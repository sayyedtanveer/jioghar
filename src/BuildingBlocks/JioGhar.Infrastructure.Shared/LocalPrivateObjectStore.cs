using JioGhar.SharedKernel;

namespace JioGhar.Infrastructure.Shared;

public interface IPrivateObjectStore
{
    Task<string> SaveQuarantineAsync(
        string safeFileName,
        string contentType,
        Stream content,
        long maxBytes = 20 * 1024 * 1024,
        CancellationToken cancellationToken = default);

    Task<Stream> OpenReadAsync(string objectKey, CancellationToken cancellationToken = default);
}

/// <summary>
/// Development-only private filesystem storage adapter.
/// Stores files outside webroot, prevents path traversal, and validates MIME + size.
/// </summary>
public sealed class LocalPrivateObjectStore(string rootDirectory) : IPrivateObjectStore
{
    private static readonly HashSet<string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "application/pdf",
        "image/jpeg",
        "image/png"
    };

    private readonly string _root = Path.GetFullPath(rootDirectory);

    public async Task<string> SaveQuarantineAsync(
        string safeFileName,
        string contentType,
        Stream content,
        long maxBytes = 20 * 1024 * 1024,
        CancellationToken cancellationToken = default)
    {
        if (!AllowedContentTypes.Contains(contentType))
        {
            throw new BusinessRuleValidationException(new UnsupportedFileTypeRule(contentType));
        }

        var cleanName = Path.GetFileName(safeFileName);
        if (string.IsNullOrWhiteSpace(cleanName))
        {
            throw new ArgumentException("Invalid file name.", nameof(safeFileName));
        }

        var objectKey = $"quarantine/{Guid.NewGuid():N}_{cleanName}";
        var fullPath = ResolveSafePath(objectKey);
        Directory.CreateDirectory(Path.GetDirectoryName(fullPath)!);

        await using var fs = new FileStream(fullPath, FileMode.CreateNew, FileAccess.Write, FileShare.None);
        var buffer = new byte[81920];
        long total = 0;
        int read;
        while ((read = await content.ReadAsync(buffer, cancellationToken)) > 0)
        {
            total += read;
            if (total > maxBytes)
            {
                fs.Close();
                File.Delete(fullPath);
                throw new BusinessRuleValidationException(new FileSizeExceededRule(maxBytes));
            }
            await fs.WriteAsync(buffer.AsMemory(0, read), cancellationToken);
        }

        return objectKey;
    }

    public Task<Stream> OpenReadAsync(string objectKey, CancellationToken cancellationToken = default)
    {
        var fullPath = ResolveSafePath(objectKey);
        if (!File.Exists(fullPath))
        {
            throw new FileNotFoundException("Private object not found.", objectKey);
        }
        Stream stream = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.Read);
        return Task.FromResult(stream);
    }

    private string ResolveSafePath(string objectKey)
    {
        var normalized = objectKey.Replace('\\', '/').TrimStart('/');
        var combined = Path.GetFullPath(Path.Combine(_root, normalized));
        if (!combined.StartsWith(_root + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
        {
            throw new UnauthorizedAccessException("Path traversal attempt blocked.");
        }
        return combined;
    }

    private sealed class UnsupportedFileTypeRule(string contentType) : IBusinessRule
    {
        public string Code => "UNSUPPORTED_FILE_TYPE";
        public string Message => $"File type '{contentType}' is not allowed. Accepted: PDF, JPEG, PNG.";
        public bool IsBroken() => true;
    }

    private sealed class FileSizeExceededRule(long maxBytes) : IBusinessRule
    {
        public string Code => "FILE_TOO_LARGE";
        public string Message => $"File exceeds maximum allowed size of {maxBytes / (1024 * 1024)} MB.";
        public bool IsBroken() => true;
    }

    internal static void ValidateUploadMetadata(string safeFileName, string contentType)
    {
        if (!AllowedContentTypes.Contains(contentType))
            throw new BusinessRuleValidationException(new UnsupportedFileTypeRule(contentType));

        if (string.IsNullOrWhiteSpace(Path.GetFileName(safeFileName)))
            throw new ArgumentException("Invalid file name.", nameof(safeFileName));
    }

    internal static async Task<byte[]> ReadBoundedBytesAsync(Stream content, long maxBytes, CancellationToken ct)
    {
        using var ms = new MemoryStream();
        var buffer = new byte[81920];
        long total = 0;
        int read;
        while ((read = await content.ReadAsync(buffer, ct)) > 0)
        {
            total += read;
            if (total > maxBytes)
                throw new BusinessRuleValidationException(new FileSizeExceededRule(maxBytes));
            ms.Write(buffer, 0, read);
        }
        return ms.ToArray();
    }
}
