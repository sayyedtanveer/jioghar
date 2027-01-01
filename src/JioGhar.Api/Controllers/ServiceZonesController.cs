using JioGhar.Application.Abstractions;
using JioGhar.Modules.Configuration.Application;
using JioGhar.Modules.Configuration.Contracts;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JioGhar.Api.Controllers;

[ApiController]
[Route("api/v1/configuration/service-zones")]
public sealed class ServiceZonesController(
    IQueryDispatcher queryDispatcher,
    ICommandDispatcher commandDispatcher) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IReadOnlyList<ServiceZoneDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<ServiceZoneDto>>> GetZones(
        [FromQuery] bool onlyEnabled = true,
        CancellationToken cancellationToken = default)
    {
        var zones = await queryDispatcher.DispatchAsync<GetServiceZonesQuery, IReadOnlyList<ServiceZoneDto>>(
            new GetServiceZonesQuery(onlyEnabled),
            cancellationToken);
        return Ok(zones);
    }

    [HttpPost]
    [Authorize(Roles = "Administrator,OperationsManager")]
    [ProducesResponseType(typeof(ServiceZoneDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ServiceZoneDto>> CreateZone(
        [FromBody] CreateServiceZoneCommand command,
        CancellationToken cancellationToken = default)
    {
        var result = await commandDispatcher.DispatchAsync<CreateServiceZoneCommand, Result<ServiceZoneDto>>(
            command,
            cancellationToken);

        if (result.IsFailure)
        {
            return Problem(
                title: "Service zone creation failed",
                detail: result.Error.Message,
                statusCode: result.Error.HttpStatus ?? StatusCodes.Status400BadRequest);
        }

        return CreatedAtAction(nameof(GetZones), new { id = result.Value.Id }, result.Value);
    }
}
