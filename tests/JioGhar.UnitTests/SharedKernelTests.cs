using FluentAssertions;
using JioGhar.SharedKernel;
using Xunit;

namespace JioGhar.UnitTests;

public sealed class SharedKernelTests
{
    [Fact]
    public void Money_Should_Store_Integer_Paise_And_Prevent_Negative()
    {
        var money = Money.FromRupees(12500000.50m);
        money.Paise.Should().Be(1250000050L);
        money.Currency.Should().Be("INR");

        var act = () => Money.FromPaise(-1);
        act.Should().Throw<ArgumentOutOfRangeException>();
    }

    [Fact]
    public void PropertyArea_Should_Preserve_Basis_And_Unit()
    {
        var area = new PropertyArea(1050.75m, AreaBasis.Carpet, AreaUnit.SqFt);
        area.Basis.Should().Be(AreaBasis.Carpet);
        area.Unit.Should().Be(AreaUnit.SqFt);
        area.Value.Should().Be(1050.75m);
    }

    [Fact]
    public void DateRange_Should_Reject_End_Before_Start()
    {
        var act = () => new DateRange(new DateOnly(2027, 2, 1), new DateOnly(2027, 1, 1));
        act.Should().Throw<ArgumentException>();
    }
}
