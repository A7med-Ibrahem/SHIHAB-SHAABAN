using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShihabShaaban.Application.DTOs.Workouts;
using ShihabShaaban.Application.Interfaces;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Authorize(Policy = "CoachOnly")]
public class CoachWorkoutPlansController(IWorkoutService service) : ControllerBase
{
    [HttpGet("api/v1/coach/clients/{clientId:guid}/workout-plans")]
    public async Task<IActionResult> GetClientPlans(Guid clientId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => Ok(await service.GetClientPlansAsync(clientId, page, pageSize, ct));

    [HttpPost("api/v1/coach/clients/{clientId:guid}/workout-plans")]
    public async Task<IActionResult> Assign(Guid clientId, [FromBody] AssignWorkoutPlanRequest request, CancellationToken ct)
    {
        var result = await service.AssignPlanToClientAsync(clientId, request, ct);
        return result.Succeeded ? Created($"/api/v1/coach/workout-plans/{result.Data!.Id}", result.Data) : MapError(result);
    }

    [HttpGet("api/v1/coach/workout-plans/{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetPlanAsync(id, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpPut("api/v1/coach/workout-plans/{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateWorkoutPlanRequest request, CancellationToken ct)
    {
        var result = await service.UpdatePlanAsync(id, request, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpPatch("api/v1/coach/workout-plans/{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateWorkoutPlanStatusRequest request, CancellationToken ct)
    {
        var result = await service.UpdatePlanStatusAsync(id, request.Status, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpPost("api/v1/coach/workout-plans/{id:guid}/copy-to/{clientId:guid}")]
    public async Task<IActionResult> CopyTo(Guid id, Guid clientId, CancellationToken ct)
    {
        var result = await service.CopyPlanToClientAsync(id, clientId, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpGet("api/v1/coach/clients/{clientId:guid}/workout-sessions")]
    public async Task<IActionResult> GetClientSessions(Guid clientId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => Ok(await service.GetClientSessionsForCoachAsync(clientId, page, pageSize, ct));

    [HttpGet("api/v1/coach/clients/{clientId:guid}/exercise-progress")]
    public async Task<IActionResult> GetClientProgress(Guid clientId, [FromQuery] string exerciseName, CancellationToken ct)
    {
        var result = await service.GetClientExerciseProgressAsync(clientId, exerciseName, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    private IActionResult MapError<T>(WorkoutOperationResult<T> result) => result.ErrorCode switch
    {
        "not_found" => NotFound(new ProblemDetails { Title = "Not found.", Detail = result.ErrorMessage, Status = StatusCodes.Status404NotFound }),
        "validation_error" => BadRequest(ValidationProblemFactory.Create("Invalid request.", result.ErrorMessage, result.FieldErrors)),
        _ => BadRequest(ValidationProblemFactory.Create("Request failed.", result.ErrorMessage, result.FieldErrors))
    };
}
