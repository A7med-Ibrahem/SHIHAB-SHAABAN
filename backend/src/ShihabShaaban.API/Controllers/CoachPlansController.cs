using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShihabShaaban.Application.DTOs.Subscriptions;
using ShihabShaaban.Application.Interfaces;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Route("api/v1/coach/plans")]
[Authorize(Policy = "CoachOnly")]
public class CoachPlansController(ISubscriptionService service) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<SubscriptionPlanDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetPlans([FromQuery] bool includeInactive = true, CancellationToken ct = default)
    {
        var plans = await service.GetPlansAsync(includeInactive, ct);
        return Ok(plans);
    }

    [HttpPost]
    [ProducesResponseType(typeof(SubscriptionPlanDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CreatePlan([FromBody] CreateSubscriptionPlanRequest request, CancellationToken ct)
    {
        var result = await service.CreatePlanAsync(request, ct);
        if (!result.Succeeded) return MapError(result);
        return Created($"/api/v1/coach/plans/{result.Data!.Id}", result.Data);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(SubscriptionPlanDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdatePlan(Guid id, [FromBody] UpdateSubscriptionPlanRequest request, CancellationToken ct)
    {
        var result = await service.UpdatePlanAsync(id, request, ct);
        if (!result.Succeeded) return MapError(result);
        return Ok(result.Data);
    }

    [HttpPatch("{id:guid}/active")]
    [ProducesResponseType(typeof(SubscriptionPlanDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> SetPlanActive(Guid id, [FromBody] SetSubscriptionPlanActiveRequest request, CancellationToken ct)
    {
        var result = await service.SetPlanActiveAsync(id, request.IsActive, ct);
        if (!result.Succeeded) return MapError(result);
        return Ok(result.Data);
    }

    private IActionResult MapError<T>(SubscriptionOperationResult<T> result)
    {
        return result.ErrorCode switch
        {
            "not_found" => NotFound(new ProblemDetails { Title = "Not found.", Detail = result.ErrorMessage, Status = StatusCodes.Status404NotFound }),
            "validation_error" => BadRequest(ValidationProblemFactory.Create("Invalid request.", result.ErrorMessage, result.FieldErrors)),
            _ => BadRequest(ValidationProblemFactory.Create("Request failed.", result.ErrorMessage, result.FieldErrors))
        };
    }
}
