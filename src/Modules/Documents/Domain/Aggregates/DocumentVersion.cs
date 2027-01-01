using JioGhar.SharedKernel;

namespace JioGhar.Modules.Documents.Domain;

public enum DocumentGate { G0 = 0, G1 = 1, G2 = 2, G3 = 3, G4 = 4, G5 = 5, G6 = 6 }
public enum DocumentVersionStatus { Uploading = 1, ScanPending = 2, Quarantined = 3, ReviewPending = 4, NeedsCorrection = 5, Accepted = 6, Rejected = 7, Superseded = 8, Stale = 9 }

public sealed class DocumentVersion : AggregateRoot<Guid>
{
    public string DocumentCode { get; private set; } = string.Empty;
    public int VersionNumber { get; private set; }
    public Guid UploadedByUserId { get; private set; }
    public Guid? CaseId { get; private set; }
    public string PrivateObjectKey { get; private set; } = string.Empty;
    public DocumentVersionStatus Status { get; private set; } = DocumentVersionStatus.ScanPending;
    public Guid? ReviewedByUserId { get; private set; }
    public string? RejectionReason { get; private set; }

    private DocumentVersion() { }

    public static DocumentVersion CreateUpload(string documentCode, int versionNumber, Guid uploadedByUserId, string privateObjectKey, Guid? caseId = null)
    {
        return new DocumentVersion
        {
            Id = Guid.NewGuid(),
            DocumentCode = documentCode.Trim().ToUpperInvariant(),
            VersionNumber = versionNumber,
            UploadedByUserId = uploadedByUserId,
            CaseId = caseId,
            PrivateObjectKey = privateObjectKey,
            Status = DocumentVersionStatus.ScanPending
        };
    }

    public void RecordScanResult(bool isClean)
    {
        Status = isClean ? DocumentVersionStatus.ReviewPending : DocumentVersionStatus.Quarantined;
        IncrementVersion();
    }

    public void Review(Guid reviewerUserId, bool accepted, string? reason)
    {
        if (Status != DocumentVersionStatus.ReviewPending)
            throw new BusinessRuleValidationException(new DocumentScanRequiredBeforeReviewRule(Status));

        if (reviewerUserId == UploadedByUserId)
            throw new BusinessRuleValidationException(new SelfApprovalForbiddenRule());

        if (!accepted && string.IsNullOrWhiteSpace(reason))
            throw new ArgumentException("Rejection/correction reason is required.", nameof(reason));

        ReviewedByUserId = reviewerUserId;
        RejectionReason = accepted ? null : reason?.Trim();
        Status = accepted ? DocumentVersionStatus.Accepted : DocumentVersionStatus.NeedsCorrection;
        IncrementVersion();
    }
}

public sealed class DocumentScanRequiredBeforeReviewRule(DocumentVersionStatus status) : IBusinessRule
{
    public string Code => "DOCUMENT_SCAN_PENDING";
    public string Message => $"Document cannot be reviewed while in status {status}. Clean malware scan is required first (DWF-004).";
    public bool IsBroken() => true;
}

public sealed class SelfApprovalForbiddenRule : IBusinessRule
{
    public string Code => "SELF_APPROVAL_FORBIDDEN";
    public string Message => "The uploader cannot review or approve their own uploaded evidence (DWF-006).";
    public bool IsBroken() => true;
}
