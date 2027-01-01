using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace JioGhar.Api.Filters;

/// <summary>
/// Enforces CSRF antiforgery token validation on cookie-authenticated state-changing requests.
/// Bearer-authenticated mobile requests and anonymous endpoints are exempt.
/// </summary>
public sealed class CookieCsrfValidationFilter(IAntiforgery antiforgery) : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var http = context.HttpContext;
        var method = http.Request.Method;
        var isStateChanging = HttpMethods.IsPost(method) ||
                              HttpMethods.IsPut(method) ||
                              HttpMethods.IsPatch(method) ||
                              HttpMethods.IsDelete(method);

        var authHeader = http.Request.Headers.Authorization.FirstOrDefault();
        var isBearerRequest = !string.IsNullOrWhiteSpace(authHeader)
            && authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase);
        var isBearerIdentity = string.Equals(
            http.User.Identity?.AuthenticationType,
            "JioGharBearer",
            StringComparison.Ordinal);

        if (isStateChanging &&
            http.User.Identity?.IsAuthenticated == true &&
            !isBearerRequest &&
            !isBearerIdentity)
        {
            try
            {
                await antiforgery.ValidateRequestAsync(http);
            }
            catch (AntiforgeryValidationException)
            {
                context.Result = new BadRequestObjectResult(new ProblemDetails
                {
                    Type = "https://jioghar.in/errors/CSRF_VALIDATION_FAILED",
                    Title = "CSRF token missing or invalid",
                    Status = 400,
                    Detail = "Obtain a valid CSRF token from GET /api/v1/auth/csrf and send it in the X-CSRF-TOKEN header."
                });
                return;
            }
        }

        await next();
    }
}
