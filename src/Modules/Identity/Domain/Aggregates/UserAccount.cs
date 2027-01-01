using JioGhar.SharedKernel;

namespace JioGhar.Modules.Identity.Domain;

public enum AccountStatus
{
    Active = 1,
    Restricted = 2,
    Deleted = 3
}

/// <summary>
/// Approved JioGhar roles per BRD Section 4. External Broker role is explicitly excluded.
/// </summary>
public static class JioGharRoles
{
    public const string BuyerTenant = "BuyerTenant";
    public const string Owner = "Owner";
    public const string CoOwner = "CoOwner";
    public const string AuthorizedRepresentative = "AuthorizedRepresentative";
    public const string RelationshipManager = "RelationshipManager";
    public const string FieldExecutive = "FieldExecutive";
    public const string VerificationReviewer = "VerificationReviewer";
    public const string LegalReviewer = "LegalReviewer";
    public const string FinanceUser = "FinanceUser";
    public const string SupportOfficer = "SupportOfficer";
    public const string OperationsManager = "OperationsManager";
    public const string Administrator = "Administrator";
    public const string SpecialistProvider = "SpecialistProvider";

    public static readonly IReadOnlySet<string> AllAllowed = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
    {
        BuyerTenant, Owner, CoOwner, AuthorizedRepresentative,
        RelationshipManager, FieldExecutive, VerificationReviewer,
        LegalReviewer, FinanceUser, SupportOfficer, OperationsManager,
        Administrator, SpecialistProvider
    };
}

public sealed class UserAccount : AggregateRoot<Guid>
{
    private readonly List<RoleGrant> _roleGrants = [];
    private readonly List<ConsentRecord> _consents = [];

    public string NormalizedMobile { get; private set; } = string.Empty;
    public string? Email { get; private set; }
    public string FullName { get; private set; } = string.Empty;
    public bool AdultDeclared { get; private set; }
    public string PreferredLanguage { get; private set; } = "en";
    public AccountStatus Status { get; private set; } = AccountStatus.Active;
    public IReadOnlyCollection<RoleGrant> RoleGrants => _roleGrants.AsReadOnly();
    public IReadOnlyCollection<ConsentRecord> Consents => _consents.AsReadOnly();

    private UserAccount() { }

    private UserAccount(Guid id, string normalizedMobile, string fullName, bool adultDeclared)
        : base(id)
    {
        NormalizedMobile = normalizedMobile;
        FullName = fullName.Trim();
        AdultDeclared = adultDeclared;
    }

    public void UpdateProfile(string fullName, string preferredLanguage)
    {
        if (string.IsNullOrWhiteSpace(fullName)) throw new ArgumentException("Full name is required.", nameof(fullName));
        FullName = fullName.Trim();
        PreferredLanguage = string.IsNullOrWhiteSpace(preferredLanguage) ? "en" : preferredLanguage.Trim().ToLowerInvariant();
        IncrementVersion();
    }

    public static UserAccount Register(string normalizedMobile, string fullName, bool adultDeclared)
    {
        if (!adultDeclared)
        {
            throw new BusinessRuleValidationException(new AdultContractingDeclarationRequiredRule());
        }

        var user = new UserAccount(Guid.NewGuid(), normalizedMobile.Trim(), fullName, adultDeclared);
        user.GrantRole(JioGharRoles.BuyerTenant, null);
        return user;
    }

    public void GrantRole(string role, string? serviceZoneCode)
    {
        if (!JioGharRoles.AllAllowed.Contains(role))
        {
            throw new BusinessRuleValidationException(new ForbiddenExternalBrokerRoleRule(role));
        }

        if (_roleGrants.All(r => !string.Equals(r.Role, role, StringComparison.OrdinalIgnoreCase) || r.RevokedAtUtc != null))
        {
            _roleGrants.Add(new RoleGrant(Guid.NewGuid(), Id, role, serviceZoneCode, DateTimeOffset.UtcNow));
            IncrementVersion();
        }
    }

    public void RecordConsent(string purpose, string policyVersion, bool granted, DateTimeOffset nowUtc)
    {
        _consents.Add(new ConsentRecord(Guid.NewGuid(), Id, purpose, policyVersion, granted, nowUtc));
        IncrementVersion();
    }
}

public sealed class RoleGrant : Entity<Guid>
{
    public Guid UserId { get; private set; }
    public string Role { get; private set; } = string.Empty;
    public string? ServiceZoneCode { get; private set; }
    public DateTimeOffset GrantedAtUtc { get; private set; }
    public DateTimeOffset? RevokedAtUtc { get; private set; }

    private RoleGrant() { }

    internal RoleGrant(Guid id, Guid userId, string role, string? serviceZoneCode, DateTimeOffset grantedAtUtc)
        : base(id)
    {
        UserId = userId;
        Role = role;
        ServiceZoneCode = serviceZoneCode;
        GrantedAtUtc = grantedAtUtc;
    }

    public void Revoke(DateTimeOffset nowUtc) => RevokedAtUtc ??= nowUtc;
}

public sealed class ConsentRecord : Entity<Guid>
{
    public Guid UserId { get; private set; }
    public string Purpose { get; private set; } = string.Empty;
    public string PolicyVersion { get; private set; } = string.Empty;
    public bool Granted { get; private set; }
    public DateTimeOffset RecordedAtUtc { get; private set; }

    private ConsentRecord() { }

    internal ConsentRecord(Guid id, Guid userId, string purpose, string policyVersion, bool granted, DateTimeOffset recordedAtUtc)
        : base(id)
    {
        UserId = userId;
        Purpose = purpose;
        PolicyVersion = policyVersion;
        Granted = granted;
        RecordedAtUtc = recordedAtUtc;
    }
}

public sealed class AuditEvent : Entity<Guid>
{
    public Guid? ActorUserId { get; private set; }
    public string Action { get; private set; } = string.Empty;
    public string ResourceType { get; private set; } = string.Empty;
    public string ResourceId { get; private set; } = string.Empty;
    public string CorrelationId { get; private set; } = string.Empty;
    public string SanitizedSummary { get; private set; } = string.Empty;
    public DateTimeOffset OccurredAtUtc { get; private set; }

    private AuditEvent() { }

    public AuditEvent(
        Guid? actorUserId,
        string action,
        string resourceType,
        string resourceId,
        string correlationId,
        string sanitizedSummary,
        DateTimeOffset occurredAtUtc)
        : base(Guid.NewGuid())
    {
        ActorUserId = actorUserId;
        Action = action;
        ResourceType = resourceType;
        ResourceId = resourceId;
        CorrelationId = correlationId;
        SanitizedSummary = sanitizedSummary;
        OccurredAtUtc = occurredAtUtc;
    }
}

public sealed class AdultContractingDeclarationRequiredRule : IBusinessRule
{
    public string Code => "ADULT_DECLARATION_REQUIRED";
    public string Message => "An adult contracting-party declaration is required to register.";
    public bool IsBroken() => true;
}

public sealed class ForbiddenExternalBrokerRoleRule(string attemptedRole) : IBusinessRule
{
    public string Code => "BROKER_ROLE_FORBIDDEN";
    public string Message => $"Role '{attemptedRole}' is not permitted. External broker accounts are prohibited.";
    public bool IsBroken() => true;
}
