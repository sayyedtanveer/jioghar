using JioGhar.SharedKernel;

namespace JioGhar.Modules.Documents.Domain;

public enum RequirementBasis { OperationalRequired = 1, LegallyApplicable = 2, ConditionalPendingDecision = 3, Optional = 4, NotApplicable = 5 }
public enum RequirementSatisfactionStatus { Missing = 1, InReview = 2, NeedsCorrection = 3, Accepted = 4, NotApplicable = 5 }

public sealed class ChecklistRequirement : AggregateRoot<Guid>
{
    public Guid CaseId { get; private set; }
    public string DocumentCode { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public DocumentGate RequiredGate { get; private set; }
    public RequirementBasis Basis { get; private set; }
    public RequirementSatisfactionStatus Status { get; private set; } = RequirementSatisfactionStatus.Missing;
    public string? NotApplicableReason { get; private set; }
    public Guid? DecidedByUserId { get; private set; }

    private ChecklistRequirement() { }

    public static ChecklistRequirement Create(Guid caseId, string docCode, string title, DocumentGate gate, RequirementBasis basis)
    {
        return new ChecklistRequirement
        {
            Id = Guid.NewGuid(),
            CaseId = caseId,
            DocumentCode = docCode,
            Title = title,
            RequiredGate = gate,
            Basis = basis,
            Status = RequirementSatisfactionStatus.Missing
        };
    }

    public void MarkNotApplicable(Guid reviewerUserId, string reason)
    {
        if (string.IsNullOrWhiteSpace(reason)) throw new ArgumentException("NotApplicable rationale is required (DWF-007).", nameof(reason));
        Basis = RequirementBasis.NotApplicable;
        Status = RequirementSatisfactionStatus.NotApplicable;
        DecidedByUserId = reviewerUserId;
        NotApplicableReason = reason.Trim();
        IncrementVersion();
    }

    public void MarkInReview()
    {
        if (Status is RequirementSatisfactionStatus.Missing or RequirementSatisfactionStatus.NeedsCorrection)
        {
            Status = RequirementSatisfactionStatus.InReview;
            IncrementVersion();
        }
    }

    public void MarkAccepted()
    {
        Status = RequirementSatisfactionStatus.Accepted;
        IncrementVersion();
    }
}

/// <summary>
/// Generates conditional checklists across DOC-001..D-065 (DWF-001).
/// </summary>
public static class ChecklistEngine
{
    public static IReadOnlyList<ChecklistRequirement> Generate(
        Guid caseId, bool isSale, bool hasCoOwners, bool hasRepresentative, bool hasMortgage, bool isNri, bool isRestrictedTenure)
    {
        var list = new List<ChecklistRequirement>
        {
            ChecklistRequirement.Create(caseId, "DOC-001", "Owner identity verification", DocumentGate.G1, RequirementBasis.OperationalRequired),
            ChecklistRequirement.Create(caseId, "DOC-003", "Company service mandate & publication authorization", DocumentGate.G1, RequirementBasis.OperationalRequired),
            ChecklistRequirement.Create(caseId, "DOC-005", "Current registered acquisition / entitlement instrument", DocumentGate.G1, RequirementBasis.OperationalRequired),
            ChecklistRequirement.Create(caseId, "DOC-032", "Material property and ownership disclosures", DocumentGate.G1, RequirementBasis.OperationalRequired),
            ChecklistRequirement.Create(caseId, "DOC-028", "Buyer / tenant identity verification", DocumentGate.G2, RequirementBasis.OperationalRequired),
            ChecklistRequirement.Create(caseId, "DOC-033", "Accepted offer / commercial terms snapshot", DocumentGate.G2, RequirementBasis.OperationalRequired),
            ChecklistRequirement.Create(caseId, "DOC-034", "Advocate due-diligence memo", DocumentGate.G3, RequirementBasis.LegallyApplicable),
            ChecklistRequirement.Create(caseId, isSale ? "DOC-036" : "DOC-043", isSale ? "Approved sale agreement draft" : "Approved rental agreement draft", DocumentGate.G4, RequirementBasis.LegallyApplicable),
            ChecklistRequirement.Create(caseId, isSale ? "DOC-038" : "DOC-044", isSale ? "Completed sale registration evidence" : "Registered rental agreement evidence", DocumentGate.G5, RequirementBasis.LegallyApplicable),
            ChecklistRequirement.Create(caseId, "DOC-048", "Possession / handover inventory, keys & meters", DocumentGate.G6, RequirementBasis.OperationalRequired)
        };

        if (hasCoOwners)
            list.Add(ChecklistRequirement.Create(caseId, "DOC-004", "Co-owner authorizations", DocumentGate.G1, RequirementBasis.LegallyApplicable));
        if (hasRepresentative)
            list.Add(ChecklistRequirement.Create(caseId, "DOC-020", "Power of attorney & execution evidence", DocumentGate.G1, RequirementBasis.LegallyApplicable));
        if (hasMortgage)
        {
            list.Add(ChecklistRequirement.Create(caseId, "DOC-017", "Current mortgage / loan statement", DocumentGate.G3, RequirementBasis.LegallyApplicable));
            list.Add(ChecklistRequirement.Create(caseId, "DOC-018", "Lender consent & payoff sequence", DocumentGate.G4, RequirementBasis.LegallyApplicable));
        }
        if (isNri)
            list.Add(ChecklistRequirement.Create(caseId, "DOC-027", "FEMA / banking / tax specialist decision", DocumentGate.G3, RequirementBasis.LegallyApplicable));
        if (isRestrictedTenure)
            list.Add(ChecklistRequirement.Create(caseId, "DOC-016", "Authority transfer / MHADA / SRA permission", DocumentGate.G1, RequirementBasis.LegallyApplicable));

        return list;
    }
}

/// <summary>
/// Purpose-bound document sharing grant with max 60s delivery URL and instant revocation (DWF-008, DWF-009).
/// </summary>
public sealed class DocumentAccessGrant : AggregateRoot<Guid>
{
    public Guid DocumentVersionId { get; private set; }
    public Guid RecipientUserId { get; private set; }
    public string Purpose { get; private set; } = string.Empty;
    public DateTimeOffset ExpiresAtUtc { get; private set; }
    public DateTimeOffset? RevokedAtUtc { get; private set; }

    private DocumentAccessGrant() { }

    public static DocumentAccessGrant Grant(Guid documentVersionId, Guid recipientUserId, string purpose, DateTimeOffset nowUtc, TimeSpan ttl)
    {
        return new DocumentAccessGrant
        {
            Id = Guid.NewGuid(),
            DocumentVersionId = documentVersionId,
            RecipientUserId = recipientUserId,
            Purpose = purpose.Trim(),
            ExpiresAtUtc = nowUtc.Add(ttl)
        };
    }

    public bool IsActive(DateTimeOffset nowUtc) => RevokedAtUtc is null && nowUtc <= ExpiresAtUtc;

    public void Revoke(DateTimeOffset nowUtc)
    {
        RevokedAtUtc ??= nowUtc;
        IncrementVersion();
    }
}
