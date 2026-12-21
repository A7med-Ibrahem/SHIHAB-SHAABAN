using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using ShihabShaaban.Application.DTOs.Auth;
using ShihabShaaban.Application.DTOs.Clients;
using ShihabShaaban.Application.Interfaces;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Route("api/v1/coach/clients")]
[Authorize(Policy = "CoachOnly")]
public class CoachClientsController(IClientManagementService service) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(PagedClientsResult), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetClients(
        [FromQuery] string? search,
        [FromQuery] string? status,
        [FromQuery] string? sort,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var result = await service.GetClientsAsync(new ClientListQuery(search, status, sort ?? "newest", page, pageSize), ct);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ClientProfileDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetClientById(Guid id, CancellationToken ct)
    {
        var client = await service.GetClientByIdAsync(id, ct);
        if (client is null)
            return NotFound(new ProblemDetails { Title = "Client not found.", Status = StatusCodes.Status404NotFound });

        return Ok(client);
    }

    [HttpPost]
    [ProducesResponseType(typeof(ClientProfileDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CreateClient([FromBody] CreateClientRequest request, CancellationToken ct)
    {
        var result = await service.CreateClientAsync(request, ct);
        if (!result.Succeeded)
            return MapError(result);

        return CreatedAtAction(nameof(GetClientById), new { id = result.Client!.Id }, result.Client);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(ClientProfileDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> UpdateClient(Guid id, [FromBody] UpdateClientRequest request, CancellationToken ct)
    {
        var result = await service.UpdateClientAsync(id, request, ct);
        if (!result.Succeeded)
            return MapError(result);

        return Ok(result.Client);
    }

    [HttpPatch("{id:guid}/status")]
    [ProducesResponseType(typeof(ClientProfileDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateClientStatus(Guid id, [FromBody] UpdateClientStatusRequest request, CancellationToken ct)
    {
        var result = await service.UpdateClientStatusAsync(id, request.IsActive, ct);
        if (!result.Succeeded)
            return MapError(result);

        return Ok(result.Client);
    }

    [HttpPost("{id:guid}/reset-password")]
    [EnableRateLimiting("coach-reset-password")]
    [ProducesResponseType(typeof(ResetClientPasswordResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ResetClientPassword(Guid id, CancellationToken ct)
    {
        var result = await service.ResetClientPasswordAsync(id, ct);
        if (!result.Succeeded || result.TemporaryPassword is null)
        {
            return NotFound(new ProblemDetails
            {
                Title = "Client not found.",
                Detail = result.ErrorMessage,
                Status = StatusCodes.Status404NotFound
            });
        }

        return Ok(new ResetClientPasswordResponse(id, result.TemporaryPassword));
    }

    private IActionResult MapError(ClientOperationResult result)
    {
        return result.ErrorCode switch
        {
            "not_found" => NotFound(new ProblemDetails { Title = "Client not found.", Detail = result.ErrorMessage, Status = StatusCodes.Status404NotFound }),
            "duplicate_email" => Conflict(ValidationProblemFactory.Create(
                "Email already exists.",
                result.ErrorMessage,
                new Dictionary<string, string> { ["email"] = result.ErrorMessage ?? "This email address is already in use." },
                StatusCodes.Status409Conflict)),
            "validation_error" => BadRequest(ValidationProblemFactory.Create("Invalid request.", result.ErrorMessage, result.FieldErrors)),
            _ => BadRequest(ValidationProblemFactory.Create("Request failed.", result.ErrorMessage, result.FieldErrors))
        };
    }
}
