using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShihabShaaban.Application.DTOs.Subscriptions;
using ShihabShaaban.Application.Interfaces;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Authorize(Policy = "CoachOnly")]
public class CoachSubscriptionsController(ISubscriptionService service) : ControllerBase
{
    [HttpGet("api/v1/coach/clients/{clientId:guid}/subscriptions")]
    [ProducesResponseType(typeof(IReadOnlyList<SubscriptionDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetClientSubscriptions(Guid clientId, CancellationToken ct)
    {
        var items = await service.GetClientSubscriptionsAsync(clientId, ct);
        return Ok(items);
    }

    [HttpPost("api/v1/coach/clients/{clientId:guid}/subscriptions")]
    [ProducesResponseType(typeof(SubscriptionDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CreateSubscription(Guid clientId, [FromBody] CreateSubscriptionRequest request, CancellationToken ct)
    {
        var result = await service.CreateSubscriptionAsync(clientId, request, ct);
        if (!result.Succeeded) return MapError(result);
        return Created($"/api/v1/coach/subscriptions/{result.Data!.Id}", result.Data);
    }

    [HttpGet("api/v1/coach/subscriptions")]
    [ProducesResponseType(typeof(PagedSubscriptionsResult), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetSubscriptions(
        [FromQuery] string? search,
        [FromQuery] string? effectiveStatus,
        [FromQuery] string? paymentStatus,
        [FromQuery] int? expiringWithinDays,
        [FromQuery] Guid? planId,
        [FromQuery] string? sort,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var result = await service.GetSubscriptionsAsync(new SubscriptionListQuery(search, effectiveStatus, paymentStatus, expiringWithinDays, planId, sort ?? "endDateAsc", page, pageSize), ct);
        return Ok(result);
    }

    [HttpGet("api/v1/coach/subscriptions/summary")]
    [ProducesResponseType(typeof(SubscriptionSummaryDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetSummary(CancellationToken ct)
    {
        var result = await service.GetSummaryAsync(ct);
        return Ok(result);
    }

    [HttpPut("api/v1/coach/subscriptions/{id:guid}")]
    [ProducesResponseType(typeof(SubscriptionDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> UpdateSubscription(Guid id, [FromBody] UpdateSubscriptionRequest request, CancellationToken ct)
    {
        var result = await service.UpdateSubscriptionAsync(id, request, ct);
        if (!result.Succeeded) return MapError(result);
        return Ok(result.Data);
    }

    [HttpPatch("api/v1/coach/subscriptions/{id:guid}/status")]
    [ProducesResponseType(typeof(SubscriptionDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> UpdateSubscriptionStatus(Guid id, [FromBody] UpdateSubscriptionStatusRequest request, CancellationToken ct)
    {
        var result = await service.UpdateSubscriptionStatusAsync(id, request, ct);
        if (!result.Succeeded) return MapError(result);
        return Ok(result.Data);
    }

    [HttpPost("api/v1/coach/subscriptions/{id:guid}/renew")]
    [ProducesResponseType(typeof(SubscriptionDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> RenewSubscription(Guid id, [FromBody] RenewSubscriptionRequest request, CancellationToken ct)
    {
        var result = await service.RenewSubscriptionAsync(id, request, ct);
        if (!result.Succeeded) return MapError(result);
        return StatusCode(StatusCodes.Status201Created, result.Data);
    }

    private IActionResult MapError<T>(SubscriptionOperationResult<T> result)
    {
        return result.ErrorCode switch
        {
            "not_found" => NotFound(new ProblemDetails { Title = "Not found.", Detail = result.ErrorMessage, Status = StatusCodes.Status404NotFound }),
            "overlap" => Conflict(new ProblemDetails { Title = "Subscription dates overlap.", Detail = result.ErrorMessage, Status = StatusCodes.Status409Conflict }),
            "invalid_status" => Conflict(new ProblemDetails { Title = "Invalid status transition.", Detail = result.ErrorMessage, Status = StatusCodes.Status409Conflict }),
            "validation_error" => BadRequest(ValidationProblemFactory.Create("Invalid request.", result.ErrorMessage, result.FieldErrors)),
            _ => BadRequest(ValidationProblemFactory.Create("Request failed.", result.ErrorMessage, result.FieldErrors))
        };
    }
}
