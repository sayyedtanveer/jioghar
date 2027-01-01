using JioGhar.SharedKernel;

namespace JioGhar.Modules.OffersAndDeals.Domain;

public enum OfferStatus { Draft = 1, Submitted = 2, Countered = 3, Accepted = 4, Rejected = 5, Withdrawn = 6, Expired = 7 }
public enum DealStage { OfferAgreed = 1, DueDiligence = 2, AgreementReady = 3, RegistrationPending = 4, HandoverPending = 5, Closed = 6, OnHold = 7, Cancelled = 8 }

public sealed class Offer : AggregateRoot<Guid>
{
    public Guid ListingId { get; private set; }
    public Guid PropertyId { get; private set; }
    public Guid BuyerUserId { get; private set; }
    public int RevisionNumber { get; private set; } = 1;
    public Money ProposedAmount { get; private set; } = null!;
    public DateTimeOffset ExpiresAtUtc { get; private set; }
    public bool NonFinalTermsAcknowledged { get; private set; }
    public OfferStatus Status { get; private set; } = OfferStatus.Draft;

    private Offer() { }

    public static Offer Create(Guid listingId, Guid propertyId, Guid buyerUserId, Money amount, DateTimeOffset expiresAtUtc, bool acknowledged)
    {
        if (!acknowledged) throw new BusinessRuleValidationException(new OfferNonFinalAckRequiredRule());
        return new Offer
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            PropertyId = propertyId,
            BuyerUserId = buyerUserId,
            ProposedAmount = amount,
            ExpiresAtUtc = expiresAtUtc,
            NonFinalTermsAcknowledged = true,
            Status = OfferStatus.Submitted
        };
    }

    public void Accept(DateTimeOffset nowUtc)
    {
        if (Status is not (OfferStatus.Submitted or OfferStatus.Countered))
            throw new BusinessRuleValidationException(new OfferNotAcceptableRule($"Offer is {Status}."));
        if (nowUtc > ExpiresAtUtc)
        {
            Status = OfferStatus.Expired;
            throw new BusinessRuleValidationException(new OfferNotAcceptableRule("Offer has expired (OFFER_EXPIRED)."));
        }
        Status = OfferStatus.Accepted;
        IncrementVersion();
    }

    public void Counter(Money counterAmount, DateTimeOffset newExpiresAtUtc)
    {
        if (Status is not (OfferStatus.Submitted or OfferStatus.Countered))
            throw new BusinessRuleValidationException(new OfferNotAcceptableRule($"Cannot counter offer in status {Status}."));

        ProposedAmount = counterAmount;
        ExpiresAtUtc = newExpiresAtUtc;
        RevisionNumber++;
        Status = OfferStatus.Countered;
        IncrementVersion();
    }

    public void Reject()
    {
        if (Status is not (OfferStatus.Submitted or OfferStatus.Countered))
            throw new BusinessRuleValidationException(new OfferNotAcceptableRule($"Cannot reject offer in status {Status}."));

        Status = OfferStatus.Rejected;
        IncrementVersion();
    }

    public void Withdraw()
    {
        if (Status is not (OfferStatus.Submitted or OfferStatus.Countered or OfferStatus.Draft))
            throw new BusinessRuleValidationException(new OfferNotAcceptableRule($"Cannot withdraw offer in status {Status}."));

        Status = OfferStatus.Withdrawn;
        IncrementVersion();
    }
}

public sealed class Deal : AggregateRoot<Guid>
{
    public string CaseReference { get; private set; } = string.Empty;
    public Guid PropertyId { get; private set; }
    public Guid ListingId { get; private set; }
    public Guid AcceptedOfferId { get; private set; }
    public Guid BuyerUserId { get; private set; }
    public Guid OwnerUserId { get; private set; }
    public Money AgreedAmount { get; private set; } = null!;
    public DealStage Stage { get; private set; } = DealStage.OfferAgreed;
    public bool SocietyTransferCompletedOrAcknowledged { get; private set; }
    public bool HandoverChecklistSigned { get; private set; }

    private Deal() { }

    public static Deal CreateFromAcceptedOffer(Offer offer, Guid ownerUserId, string caseReference)
    {
        if (offer.Status != OfferStatus.Accepted)
            throw new InvalidOperationException("Deal requires an Accepted offer.");

        return new Deal
        {
            Id = Guid.NewGuid(),
            CaseReference = caseReference,
            PropertyId = offer.PropertyId,
            ListingId = offer.ListingId,
            AcceptedOfferId = offer.Id,
            BuyerUserId = offer.BuyerUserId,
            OwnerUserId = ownerUserId,
            AgreedAmount = offer.ProposedAmount,
            Stage = DealStage.OfferAgreed
        };
    }

    public bool IsParticipant(Guid userId) => userId == BuyerUserId || userId == OwnerUserId;

    public void AdvanceStage(DealStage targetStage, bool requiredGatePassed)
    {
        if (!requiredGatePassed)
            throw new BusinessRuleValidationException(new MandatoryGateBlockedRule(targetStage));

        if (targetStage == DealStage.Closed && (!HandoverChecklistSigned || !SocietyTransferCompletedOrAcknowledged))
            throw new BusinessRuleValidationException(new MandatoryGateBlockedRule(targetStage));

        Stage = targetStage;
        IncrementVersion();
    }

    public void MarkHandoverAndSocietyReady(bool handoverSigned, bool societyReadyOrAcknowledged)
    {
        HandoverChecklistSigned = handoverSigned;
        SocietyTransferCompletedOrAcknowledged = societyReadyOrAcknowledged;
        IncrementVersion();
    }
}

public sealed class OfferNonFinalAckRequiredRule : IBusinessRule
{
    public string Code => "OFFER_ACK_REQUIRED";
    public string Message => "Buyer must acknowledge that the offer is conditional and not a final transfer.";
    public bool IsBroken() => true;
}

public sealed class OfferNotAcceptableRule(string msg) : IBusinessRule
{
    public string Code => "OFFER_EXPIRED";
    public string Message => msg;
    public bool IsBroken() => true;
}

public sealed class MandatoryGateBlockedRule(DealStage target) : IBusinessRule
{
    public string Code => "GATE_BLOCKED";
    public string Message => $"Cannot advance deal to {target}: mandatory document/handover gate is incomplete.";
    public bool IsBroken() => true;
}
