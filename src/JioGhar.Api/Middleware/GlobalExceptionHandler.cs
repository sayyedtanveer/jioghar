using FluentValidation;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace JioGhar.Api.Middleware;

public sealed class GlobalExceptionHandler(
    ILogger<GlobalExceptionHandler> logger,
    IHostEnvironment environment) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        var traceId = httpContext.Items[CorrelationIdMiddleware.HeaderName]?.ToString()
            ?? httpContext.TraceIdentifier;

        ProblemDetails problem = exception switch
        {
            ValidationException validationEx => CreateValidationProblem(validationEx, traceId),
            BusinessRuleValidationException ruleEx => CreateProblem(
                StatusCodes.Status422UnprocessableEntity,
                ruleEx.Code,
                "Business rule violation",
                ruleEx.Message,
                traceId),
            _ => CreateUnexpectedProblem(exception, traceId)
        };

        httpContext.Response.StatusCode = problem.Status ?? StatusCodes.Status500InternalServerError;
        httpContext.Response.ContentType = "application/problem+json";
        await httpContext.Response.WriteAsJsonAsync(problem, cancellationToken);
        return true;
    }

    private static ProblemDetails CreateValidationProblem(ValidationException ex, string traceId)
    {
        var fieldErrors = ex.Errors
            .GroupBy(e => e.PropertyName)
            .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).ToArray());

        var problem = new ProblemDetails
        {
            Type = "https://jioghar.in/errors/INVALID_INPUT",
            Title = "Validation failed",
            Status = StatusCodes.Status400BadRequest,
            Detail = "One or more input fields failed validation."
        };
        problem.Extensions["code"] = "INVALID_INPUT";
        problem.Extensions["traceId"] = traceId;
        problem.Extensions["fieldErrors"] = fieldErrors;
        return problem;
    }

    private static ProblemDetails CreateProblem(int status, string code, string title, string detail, string traceId)
    {
        var problem = new ProblemDetails
        {
            Type = $"https://jioghar.in/errors/{code}",
            Title = title,
            Status = status,
            Detail = detail
        };
        problem.Extensions["code"] = code;
        problem.Extensions["traceId"] = traceId;
        return problem;
    }

    private ProblemDetails CreateUnexpectedProblem(Exception ex, string traceId)
    {
        logger.LogError(ex, "Unhandled exception for TraceId {TraceId}", traceId);
        var detail = environment.IsDevelopment()
            ? ex.Message
            : "An unexpected error occurred. Reference the traceId when contacting support.";
        return CreateProblem(
            StatusCodes.Status500InternalServerError,
            "INTERNAL_ERROR",
            "Internal server error",
            detail,
            traceId);
    }
}
