using JioGhar.SharedKernel;

namespace JioGhar.Modules.Configuration.Domain;

public enum ComplianceDocumentKind
{
    CompanyReraCertificate = 1,      // D-051
    DesignatedPersonTraining = 2,    // D-052
    GrievanceOfficerAppointment = 3, // D-053
    ProfessionalIndemnityInsurance = 4, // D-054
    AnnualComplianceFiling = 5       // D-055
}

public enum ComplianceVerificationStatus
{
    Pending = 1,
    Verified = 2,
    Expired = 3,
    Suspended = 4
}

/// <summary>
/// Company RERA & statutory compliance vault item (BFR-062, BFR-086, BFR-087).
/// </summary>
public sealed class CompanyComplianceItem : AggregateRoot<Guid>
{
    public ComplianceDocumentKind Kind { get; private set; }
    public string LegalEntityName { get; private set; } = string.Empty;
    public string? RegistrationNumber { get; private set; }
    public string PermittedGeography { get; private set; } = string.Empty;
    public string? EvidenceReference { get; private set; }
    public DateOnly? EffectiveFrom { get; private set; }
    public DateOnly? ExpiresOn { get; private set; }
    public bool IsMandatoryForPaidTransactions { get; private set; }
    public ComplianceVerificationStatus Status { get; private set; } = ComplianceVerificationStatus.Pending;
    public Guid? VerifiedByUserId { get; private set; }
    public DateTimeOffset? VerifiedAtUtc { get; private set; }

    private CompanyComplianceItem() { }

    public static CompanyComplianceItem Create(
        ComplianceDocumentKind kind,
        string legalEntityName,
        string? registrationNumber,
        string permittedGeography,
        DateOnly? effectiveFrom,
        DateOnly? expiresOn,
        bool isMandatoryForPaidTransactions)
    {
        if (string.IsNullOrWhiteSpace(legalEntityName))
            throw new ArgumentException("Legal entity name is required.", nameof(legalEntityName));

        return new CompanyComplianceItem
        {
            Id = Guid.NewGuid(),
            Kind = kind,
            LegalEntityName = legalEntityName.Trim(),
            RegistrationNumber = registrationNumber?.Trim(),
            PermittedGeography = permittedGeography.Trim(),
            EffectiveFrom = effectiveFrom,
            ExpiresOn = expiresOn,
            IsMandatoryForPaidTransactions = isMandatoryForPaidTransactions,
            Status = ComplianceVerificationStatus.Pending
        };
    }

    public void AttachEvidence(string evidenceReference)
    {
        if (string.IsNullOrWhiteSpace(evidenceReference))
            throw new ArgumentException("Evidence reference is required.", nameof(evidenceReference));
        EvidenceReference = evidenceReference.Trim();
        Status = ComplianceVerificationStatus.Pending;
        IncrementVersion();
    }

    public void Verify(Guid reviewerUserId, DateTimeOffset nowUtc, DateOnly todayIst)
    {
        if (string.IsNullOrWhiteSpace(EvidenceReference))
            throw new BusinessRuleValidationException(new ComplianceEvidenceRequiredRule());

        VerifiedByUserId = reviewerUserId;
        VerifiedAtUtc = nowUtc;
        Status = ExpiresOn.HasValue && ExpiresOn.Value < todayIst
            ? ComplianceVerificationStatus.Expired
            : ComplianceVerificationStatus.Verified;
        IncrementVersion();
    }

    public bool IsCurrentlyValid(DateOnly todayIst) =>
        Status == ComplianceVerificationStatus.Verified &&
        (!ExpiresOn.HasValue || ExpiresOn.Value >= todayIst);
}

public sealed class ComplianceEvidenceRequiredRule : IBusinessRule
{
    public string Code => "COMPLIANCE_EVIDENCE_REQUIRED";
    public string Message => "Supporting evidence must be uploaded before verifying a compliance item.";
    public bool IsBroken() => true;
}

/// <summary>
/// Enforces BRD v2.0 Section K.2 marketing claims governance.
/// </summary>
public static class MarketingClaimsPolicy
{
    private static readonly string[] ProhibitedPhrases =
    [
        "no brokerage",
        "zero brokerage",
        "we are not a broker",
        "clear title guaranteed",
        "guaranteed owner",
        "police noc"
    ];

    public static IReadOnlyList<string> CheckViolations(string text)
    {
        if (string.IsNullOrWhiteSpace(text)) return [];
        return ProhibitedPhrases
            .Where(p => text.Contains(p, StringComparison.OrdinalIgnoreCase))
            .ToArray();
    }
}
