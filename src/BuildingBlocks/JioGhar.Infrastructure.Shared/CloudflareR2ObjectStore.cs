using System.Net;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;

namespace JioGhar.Infrastructure.Shared;

public sealed class CloudflareR2Options
{
    public string AccountId { get; set; } = string.Empty;
    public string BucketName { get; set; } = "jioghar-private-vault";
    public string AccessKeyId { get; set; } = string.Empty;
    public string SecretAccessKey { get; set; } = string.Empty;
    public string KeyPrefix { get; set; } = "jioghar";
}

/// <summary>
/// Cloudflare R2 private object store using S3-compatible AWS Signature V4 (HMAC-SHA256).
/// </summary>
public sealed class CloudflareR2ObjectStore : IPrivateObjectStore
{
    private readonly CloudflareR2Options _options;
    private readonly HttpClient _http;
    private readonly string _host;

    public CloudflareR2ObjectStore(CloudflareR2Options options, HttpClient? httpClient = null)
    {
        if (string.IsNullOrWhiteSpace(options.AccountId)) throw new ArgumentException("Cloudflare R2 AccountId is required.", nameof(options));
        if (string.IsNullOrWhiteSpace(options.BucketName)) throw new ArgumentException("Cloudflare R2 BucketName is required.", nameof(options));
        if (string.IsNullOrWhiteSpace(options.AccessKeyId)) throw new ArgumentException("Cloudflare R2 AccessKeyId is required.", nameof(options));
        if (string.IsNullOrWhiteSpace(options.SecretAccessKey)) throw new ArgumentException("Cloudflare R2 SecretAccessKey is required.", nameof(options));

        _options = options;
        _http = httpClient ?? new HttpClient();
        _host = $"{options.AccountId.Trim()}.r2.cloudflarestorage.com";
    }

    public async Task<string> SaveQuarantineAsync(
        string safeFileName,
        string contentType,
        Stream content,
        long maxBytes = 20 * 1024 * 1024,
        CancellationToken cancellationToken = default)
    {
        LocalPrivateObjectStore.ValidateUploadMetadata(safeFileName, contentType);
        var cleanName = Path.GetFileName(safeFileName);
        var bytes = await LocalPrivateObjectStore.ReadBoundedBytesAsync(content, maxBytes, cancellationToken);

        var prefix = string.IsNullOrWhiteSpace(_options.KeyPrefix) ? "" : $"{_options.KeyPrefix.Trim('/')}/";
        var objectKey = $"{prefix}quarantine/{Guid.NewGuid():N}_{cleanName}";

        using var req = CreateSignedRequest(HttpMethod.Put, objectKey, bytes, contentType, DateTimeOffset.UtcNow);
        using var resp = await _http.SendAsync(req, cancellationToken);
        resp.EnsureSuccessStatusCode();
        return objectKey;
    }

    public async Task<Stream> OpenReadAsync(string objectKey, CancellationToken cancellationToken = default)
    {
        var normalized = objectKey.Replace('\\', '/').TrimStart('/');
        if (string.IsNullOrWhiteSpace(normalized) || normalized.Contains("..", StringComparison.Ordinal))
            throw new UnauthorizedAccessException("Invalid or unsafe object key.");

        using var req = CreateSignedRequest(HttpMethod.Get, normalized, [], null, DateTimeOffset.UtcNow);
        var resp = await _http.SendAsync(req, HttpCompletionOption.ResponseHeadersRead, cancellationToken);
        if (resp.StatusCode == HttpStatusCode.NotFound)
        {
            resp.Dispose();
            throw new FileNotFoundException("Private object not found in Cloudflare R2.", objectKey);
        }
        resp.EnsureSuccessStatusCode();
        return await resp.Content.ReadAsStreamAsync(cancellationToken);
    }

    public HttpRequestMessage CreateSignedRequest(
        HttpMethod method,
        string objectKey,
        byte[] payload,
        string? contentType,
        DateTimeOffset utcNow)
    {
        var encodedKey = string.Join('/', objectKey.TrimStart('/').Split('/').Select(Uri.EscapeDataString));
        var canonicalUri = $"/{_options.BucketName.Trim('/')}/{encodedKey}";
        var url = $"https://{_host}{canonicalUri}";

        var amzDate = utcNow.ToString("yyyyMMddTHHmmssZ");
        var dateStamp = utcNow.ToString("yyyyMMdd");
        var payloadHash = Sha256Hex(payload);

        var req = new HttpRequestMessage(method, url);
        if (method == HttpMethod.Put)
        {
            req.Content = new ByteArrayContent(payload);
            if (!string.IsNullOrWhiteSpace(contentType))
                req.Content.Headers.ContentType = MediaTypeHeaderValue.Parse(contentType);
        }

        req.Headers.Host = _host;
        req.Headers.TryAddWithoutValidation("x-amz-content-sha256", payloadHash);
        req.Headers.TryAddWithoutValidation("x-amz-date", amzDate);

        var canonicalHeaders = $"host:{_host}\nx-amz-content-sha256:{payloadHash}\nx-amz-date:{amzDate}\n";
        const string signedHeaders = "host;x-amz-content-sha256;x-amz-date";
        var canonicalRequest = $"{method.Method}\n{canonicalUri}\n\n{canonicalHeaders}\n{signedHeaders}\n{payloadHash}";

        var scope = $"{dateStamp}/auto/s3/aws4_request";
        var stringToSign = $"AWS4-HMAC-SHA256\n{amzDate}\n{scope}\n{Sha256Hex(Encoding.UTF8.GetBytes(canonicalRequest))}";

        var kDate = HmacSha256(Encoding.UTF8.GetBytes($"AWS4{_options.SecretAccessKey}"), dateStamp);
        var kRegion = HmacSha256(kDate, "auto");
        var kService = HmacSha256(kRegion, "s3");
        var kSigning = HmacSha256(kService, "aws4_request");
        var signature = Convert.ToHexString(HmacSha256(kSigning, stringToSign)).ToLowerInvariant();

        req.Headers.TryAddWithoutValidation(
            "Authorization",
            $"AWS4-HMAC-SHA256 Credential={_options.AccessKeyId}/{scope}, SignedHeaders={signedHeaders}, Signature={signature}");

        return req;
    }

    private static string Sha256Hex(byte[] data) =>
        Convert.ToHexString(SHA256.HashData(data)).ToLowerInvariant();

    private static byte[] HmacSha256(byte[] key, string data)
    {
        using var hmac = new HMACSHA256(key);
        return hmac.ComputeHash(Encoding.UTF8.GetBytes(data));
    }
}
