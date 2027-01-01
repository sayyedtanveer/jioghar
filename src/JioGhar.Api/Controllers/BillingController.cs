using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using JioGhar.Application.Abstractions;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using JioGhar.Modules.ServiceBilling.Domain;
using JioGhar.Modules.ServiceBilling.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record IssueServiceInvoiceRequest(Guid DealId, Guid PayerUserId, long BaseFeePaise, long TaxAmountPaise);
public sealed record CreatePaymentOrderRequest(Guid InvoiceId);
public sealed record RazorpayWebhookPayload(string ProviderEventId, string EventType, string ProviderOrderId, long AmountPaise, string Currency);
public sealed record RequestRefundPayload(Guid InvoiceId, long AmountPaise, string Reason);
public sealed record IssueCreditNotePayload(Guid InvoiceId, long AmountPaise, string Reason);

[ApiController]
[Route("api/v1/billing")]
public sealed class BillingController(
    ServiceBillingDbContext db,
    OffersAndDealsDbContext dealsDb,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider,
    IConfiguration configuration) : ControllerBase
{
    [HttpPost("invoices")]
    [Authorize(Roles = "FinanceUser,OperationsManager")]
    public async Task<IActionResult> IssueInvoice([FromBody] IssueServiceInvoiceRequest req, CancellationToken ct)
    {
        var deal = await dealsDb.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == req.DealId, ct);
        if (deal is null) return NotFound(new ProblemDetails { Title = "Deal not found", Status = 404 });

        // Server-side milestone verification (BFR-041): G5 registration evidence must be reviewed (HandoverPending or Closed)
        var milestoneEvidenced = deal.Stage is DealStage.HandoverPending or DealStage.Closed;

        var invoiceNumber = $"JG-INV-{dateTimeProvider.TodayIst.Year}-{Random.Shared.Next(10000, 99999)}";
        var invoice = ServiceInvoice.IssueAfterMilestone(
            invoiceNumber,
            req.DealId,
            req.PayerUserId,
            Money.FromPaise(req.BaseFeePaise),
            Money.FromPaise(req.TaxAmountPaise),
            milestoneEvidenced,
            dateTimeProvider.UtcNow);

        db.Invoices.Add(invoice);
        await db.SaveChangesAsync(ct);

        return Created($"/api/v1/billing/invoices/{invoice.Id}", new
        {
            invoice.Id,
            invoice.InvoiceNumber,
            TotalAmountPaise = invoice.TotalAmount.Paise,
            Status = invoice.Status.ToString()
        });
    }

    [HttpGet("invoices/my")]
    [Authorize]
    public async Task<IActionResult> MyInvoices(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var items = await db.Invoices.AsNoTracking()
            .Where(i => i.PayerUserId == currentUser.UserId.Value)
            .OrderByDescending(i => i.IssuedAtUtc)
            .Select(i => new
            {
                i.Id,
                i.InvoiceNumber,
                i.DealId,
                TotalAmountPaise = i.TotalAmount.Paise,
                Status = i.Status.ToString(),
                i.IssuedAtUtc
            })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpPost("orders")]
    [Authorize]
    public async Task<IActionResult> CreatePaymentOrder([FromBody] CreatePaymentOrderRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var invoice = await db.Invoices.AsNoTracking().FirstOrDefaultAsync(i => i.Id == req.InvoiceId, ct);
        if (invoice is null) return NotFound();

        if (invoice.PayerUserId != currentUser.UserId.Value)
            return Forbid();

        if (invoice.Status is not (InvoiceStatus.Issued or InvoiceStatus.PartPaid))
            return Conflict(new ProblemDetails { Title = "Invoice not payable", Status = 409, Detail = $"Invoice status is {invoice.Status}." });

        var order = PaymentOrder.Create(invoice.Id, $"order_dev_{Guid.NewGuid():N}"[..24], invoice.TotalAmount);
        db.PaymentOrders.Add(order);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/billing/orders/{order.Id}", new { order.Id, order.ProviderOrderId, AmountPaise = order.Amount.Paise, Status = order.Status.ToString() });
    }

    [HttpPost("webhooks/razorpay")]
    [AllowAnonymous]
    public async Task<IActionResult> HandleRazorpayWebhook(CancellationToken ct)
    {
        Request.EnableBuffering();
        using var reader = new StreamReader(Request.Body, Encoding.UTF8, leaveOpen: true);
        var rawBody = await reader.ReadToEndAsync(ct);

        var signature = Request.Headers["X-Razorpay-Signature"].FirstOrDefault();
        var webhookSecret = configuration["Payment:RazorpayWebhookSecret"] ?? "dev-only-razorpay-webhook-secret";
        if (string.IsNullOrWhiteSpace(signature) || !VerifyHmacSha256(rawBody, signature, webhookSecret))
        {
            return Unauthorized(new ProblemDetails { Title = "Invalid webhook signature", Status = 401 });
        }

        var payload = JsonSerializer.Deserialize<RazorpayWebhookPayload>(rawBody, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        if (payload is null || string.IsNullOrWhiteSpace(payload.ProviderEventId))
            return BadRequest(new ProblemDetails { Title = "Invalid webhook payload", Status = 400 });

        var alreadyProcessed = await db.WebhookReceipts.AsNoTracking()
            .AnyAsync(w => w.ProviderEventId == payload.ProviderEventId, ct);
        if (alreadyProcessed) return Ok(new { Deduplicated = true });

        db.WebhookReceipts.Add(WebhookEventReceipt.Record(payload.ProviderEventId, payload.EventType, dateTimeProvider.UtcNow));

        var order = await db.PaymentOrders.FirstOrDefaultAsync(o => o.ProviderOrderId == payload.ProviderOrderId, ct);
        if (order is not null && payload.EventType == "payment.captured")
        {
            if (payload.AmountPaise != order.Amount.Paise || !string.Equals(payload.Currency, order.Amount.Currency, StringComparison.OrdinalIgnoreCase))
            {
                return UnprocessableEntity(new ProblemDetails { Title = "Payment amount/currency mismatch", Status = 422 });
            }

            order.MarkCaptured();
            var invoice = await db.Invoices.FirstOrDefaultAsync(i => i.Id == order.InvoiceId, ct);
            invoice?.MarkPaidByVerifiedGatewayWebhook();
        }

        await db.SaveChangesAsync(ct);
        return Ok(new { Deduplicated = false });
    }

    [HttpPost("refunds")]
    [Authorize(Roles = "FinanceUser,SupportOfficer")]
    public async Task<IActionResult> RequestRefund([FromBody] RequestRefundPayload req, CancellationToken ct)
    {
        var invoice = await db.Invoices.AsNoTracking().FirstOrDefaultAsync(i => i.Id == req.InvoiceId, ct);
        if (invoice is null) return NotFound();

        var capturedPaise = await db.PaymentOrders.AsNoTracking()
            .Where(o => o.InvoiceId == invoice.Id && o.Status == PaymentOrderStatus.Captured)
            .SumAsync(o => o.Amount.Paise, ct);

        var priorRefundsPaise = await db.Refunds.AsNoTracking()
            .Where(r => r.InvoiceId == invoice.Id && r.Status != RefundStatus.Failed)
            .SumAsync(r => r.RefundAmount.Paise, ct);

        var remainingRefundablePaise = Math.Max(0L, capturedPaise - priorRefundsPaise);
        var refund = RefundRecord.Request(invoice.Id, Money.FromPaise(req.AmountPaise), req.Reason, Money.FromPaise(remainingRefundablePaise));
        db.Refunds.Add(refund);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/billing/refunds/{refund.Id}", new { refund.Id, Status = refund.Status.ToString(), RemainingRefundablePaise = remainingRefundablePaise - req.AmountPaise });
    }

    [HttpPost("credit-notes")]
    [Authorize(Roles = "FinanceUser")]
    public async Task<IActionResult> IssueCreditNote([FromBody] IssueCreditNotePayload req, CancellationToken ct)
    {
        var invoice = await db.Invoices.AsNoTracking().FirstOrDefaultAsync(i => i.Id == req.InvoiceId, ct);
        if (invoice is null) return NotFound();

        var cn = CreditNote.Issue($"JG-CN-{dateTimeProvider.TodayIst.Year}-{Random.Shared.Next(10000, 99999)}", req.InvoiceId, Money.FromPaise(req.AmountPaise), req.Reason);
        db.CreditNotes.Add(cn);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/billing/credit-notes/{cn.Id}", new { cn.Id, cn.CreditNoteNumber });
    }

    [HttpGet("invoices/{invoiceId:guid}/receipt")]
    [Authorize]
    public async Task<IActionResult> GetReceipt(Guid invoiceId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var invoice = await db.Invoices.AsNoTracking().FirstOrDefaultAsync(i => i.Id == invoiceId, ct);
        if (invoice is null) return NotFound();
        if (invoice.PayerUserId != currentUser.UserId.Value && !User.IsInRole("FinanceUser") && !User.IsInRole("Administrator"))
            return Forbid();

        var capturedPaise = await db.PaymentOrders.AsNoTracking()
            .Where(o => o.InvoiceId == invoiceId && o.Status == PaymentOrderStatus.Captured)
            .SumAsync(o => o.Amount.Paise, ct);

        return Ok(new
        {
            invoice.Id,
            invoice.InvoiceNumber,
            invoice.DealId,
            TotalAmountPaise = invoice.TotalAmount.Paise,
            CapturedPaise = capturedPaise,
            Status = invoice.Status.ToString(),
            invoice.IssuedAtUtc
        });
    }

    [HttpGet("settlements")]
    [Authorize(Roles = "FinanceUser,Administrator")]
    public async Task<IActionResult> GetSettlements(CancellationToken ct)
    {
        var capturedOrders = await db.PaymentOrders.AsNoTracking()
            .Where(o => o.Status == PaymentOrderStatus.Captured)
            .OrderByDescending(o => o.UpdatedAt)
            .Take(100)
            .Select(o => new { o.Id, o.InvoiceId, o.ProviderOrderId, AmountPaise = o.Amount.Paise, Status = o.Status.ToString(), o.UpdatedAt })
            .ToListAsync(ct);
        return Ok(capturedOrders);
    }

    public static bool VerifyHmacSha256(string rawBody, string signatureHex, string secret)
    {
        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secret));
        var computed = Convert.ToHexString(hmac.ComputeHash(Encoding.UTF8.GetBytes(rawBody)));
        var a = Encoding.UTF8.GetBytes(computed.ToLowerInvariant());
        var b = Encoding.UTF8.GetBytes(signatureHex.Trim().ToLowerInvariant());
        return a.Length == b.Length && CryptographicOperations.FixedTimeEquals(a, b);
    }
}
