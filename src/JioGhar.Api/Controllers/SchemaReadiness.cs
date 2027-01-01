using Microsoft.AspNetCore.Mvc;
using Npgsql;

namespace JioGhar.Api.Controllers;

internal static class SchemaReadiness
{
    public static bool IsSchemaOrPermissionIssue(PostgresException ex) =>
        ex.SqlState is "42P01" or "42703" or "42501";

    public static ObjectResult PendingMigration(ControllerBase controller, string scriptHint, PostgresException ex)
    {
        var isPermission = ex.SqlState == "42501";
        var problem = new ProblemDetails
        {
            Title = isPermission ? "Database table permission missing for application role" : "Database schema migration pending",
            Status = StatusCodes.Status503ServiceUnavailable,
            Detail = isPermission
                ? $"PostgreSQL role 'jioghar' lacks table/sequence privileges ({ex.MessageText}). Run GRANT ALL ON ALL TABLES/SEQUENCES IN SCHEMA ... TO jioghar as postgres."
                : $"Required PostgreSQL migration is pending manual execution ({scriptHint}).",
            Instance = controller.HttpContext.Request.Path
        };
        problem.Extensions["code"] = isPermission ? "SCHEMA_PERMISSION_PENDING" : "SCHEMA_MIGRATION_PENDING";
        problem.Extensions["pendingScripts"] = scriptHint;
        problem.Extensions["pgSqlState"] = ex.SqlState;
        return controller.StatusCode(StatusCodes.Status503ServiceUnavailable, problem);
    }
}
