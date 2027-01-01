using FluentAssertions;
using JioGhar.SharedKernel;
using NetArchTest.Rules;
using Xunit;

namespace JioGhar.ArchitectureTests;

public sealed class ModularMonolithArchitectureTests
{
    [Fact]
    public void SharedKernel_Should_Not_Depend_On_Infrastructure_Or_EfCore()
    {
        var result = Types.InAssembly(typeof(Entity<>).Assembly)
            .ShouldNot()
            .HaveDependencyOnAny(
                "Microsoft.EntityFrameworkCore",
                "Npgsql",
                "Microsoft.AspNetCore",
                "JioGhar.Infrastructure.Shared")
            .GetResult();

        result.IsSuccessful.Should().BeTrue();
    }

    [Fact]
    public void Controllers_Should_Reside_In_Api_And_Inherit_ControllerBase()
    {
        var result = Types.InAssembly(typeof(Program).Assembly)
            .That()
            .HaveNameEndingWith("Controller", StringComparison.Ordinal)
            .Should()
            .Inherit(typeof(Microsoft.AspNetCore.Mvc.ControllerBase))
            .GetResult();

        result.IsSuccessful.Should().BeTrue();
    }
}
