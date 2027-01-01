namespace JioGhar.SharedKernel;

/// <summary>
/// Monetary value stored in integer paise (INR) per BRD Section G.2.
/// </summary>
public sealed class Money : ValueObject
{
    public long Paise { get; }
    public string Currency { get; }

    private Money()
    {
        Currency = "INR";
    }

    private Money(long paise, string currency)
    {
        Paise = paise;
        Currency = currency;
    }

    public static Money FromPaise(long paise, string currency = "INR")
    {
        if (paise < 0) throw new ArgumentOutOfRangeException(nameof(paise), "Money cannot be negative.");
        if (string.IsNullOrWhiteSpace(currency)) throw new ArgumentException("Currency is required.", nameof(currency));
        return new Money(paise, currency.ToUpperInvariant());
    }

    public static Money FromRupees(decimal rupees) => FromPaise(checked((long)decimal.Round(rupees * 100m, 0, MidpointRounding.AwayFromZero)));

    public decimal ToRupees() => Paise / 100m;

    public Money Add(Money other)
    {
        if (Currency != other.Currency) throw new InvalidOperationException($"Currency mismatch: {Currency} vs {other.Currency}");
        return new Money(checked(Paise + other.Paise), Currency);
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return Paise;
        yield return Currency;
    }
}

public enum AreaBasis
{
    Carpet = 1,
    BuiltUp = 2,
    SuperBuiltUp = 3
}

public enum AreaUnit
{
    SqFt = 1,
    SqM = 2
}

/// <summary>
/// Property area with explicit basis and unit per BRD BFR-009 / BFR-058.
/// </summary>
public sealed class PropertyArea : ValueObject
{
    public decimal Value { get; }
    public AreaBasis Basis { get; }
    public AreaUnit Unit { get; }

    private PropertyArea() { }

    public PropertyArea(decimal value, AreaBasis basis, AreaUnit unit)
    {
        if (value <= 0) throw new ArgumentOutOfRangeException(nameof(value), "Area must be positive.");
        Value = decimal.Round(value, 2, MidpointRounding.AwayFromZero);
        Basis = basis;
        Unit = unit;
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return Value;
        yield return Basis;
        yield return Unit;
    }
}

public sealed class DateRange : ValueObject
{
    public DateOnly Start { get; }
    public DateOnly End { get; }

    private DateRange() { }

    public DateRange(DateOnly start, DateOnly end)
    {
        if (end < start) throw new ArgumentException("End date cannot precede start date.");
        Start = start;
        End = end;
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return Start;
        yield return End;
    }
}
