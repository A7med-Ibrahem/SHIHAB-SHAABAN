using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShihabShaaban.Application.DTOs.Clients;
using ShihabShaaban.Application.Interfaces;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Route("api/v1/client")]
[Authorize(Policy = "ClientOnly")]
public class ClientDashboardController(IClientManagementService clientService) : ControllerBase
{
    [HttpGet("dashboard")]
    [ProducesResponseType(typeof(ClientDashboardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetDashboard(CancellationToken ct)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdValue, out var userId))
        {
            return Unauthorized(new ProblemDetails { Title = "Unauthorized.", Status = StatusCodes.Status401Unauthorized });
        }

        var dashboard = await clientService.GetDashboardAsync(userId, ct);
        if (dashboard is null)
        {
            return NotFound(new ProblemDetails { Title = "Client profile not found.", Status = StatusCodes.Status404NotFound });
        }

        return Ok(dashboard);
    }

    [HttpGet("profile")]
    [ProducesResponseType(typeof(ClientSelfProfileDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetProfile(CancellationToken ct)
    {
        if (!TryGetClientUserId(out var userId))
        {
            return Unauthorized(new ProblemDetails { Title = "Unauthorized.", Status = StatusCodes.Status401Unauthorized });
        }

        var profile = await clientService.GetClientSelfProfileAsync(userId, ct);
        if (profile is null)
        {
            return NotFound(new ProblemDetails { Title = "Client profile not found.", Status = StatusCodes.Status404NotFound });
        }

        return Ok(profile);
    }

    [HttpPut("profile")]
    [ProducesResponseType(typeof(ClientSelfProfileDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateClientSelfProfileRequest request, CancellationToken ct)
    {
        if (!TryGetClientUserId(out var userId))
        {
            return Unauthorized(new ProblemDetails { Title = "Unauthorized.", Status = StatusCodes.Status401Unauthorized });
        }

        var result = await clientService.UpdateClientSelfProfileAsync(userId, request, ct);
        if (!result.Succeeded)
        {
            if (result.ErrorCode == "not_found")
            {
                return NotFound(new ProblemDetails
                {
                    Title = "Client profile not found.",
                    Detail = result.ErrorMessage,
                    Status = StatusCodes.Status404NotFound,
                });
            }

            return BadRequest(ValidationProblemFactory.Create(
                "Profile could not be updated.",
                result.ErrorMessage,
                result.FieldErrors));
        }

        return Ok(result.Profile);
    }

    private bool TryGetClientUserId(out Guid userId)
    {
        var value = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return Guid.TryParse(value, out userId);
    }
}
