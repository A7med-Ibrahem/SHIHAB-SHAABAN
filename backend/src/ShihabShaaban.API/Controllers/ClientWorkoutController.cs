using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShihabShaaban.Application.DTOs.Workouts;
using ShihabShaaban.Application.Interfaces;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Route("api/v1/client/workout")]
[Authorize(Policy = "ClientOnly")]
public class ClientWorkoutController(IWorkoutService service) : ControllerBase
{
    [HttpGet("plan")]
    public async Task<IActionResult> GetPlan(CancellationToken ct)
    {
        var result = await service.GetMyActivePlanAsync(CurrentUserId(), ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpGet("today")]
    public async Task<IActionResult> GetToday(CancellationToken ct)
    {
        var result = await service.GetMyTodayWorkoutAsync(CurrentUserId(), ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> StartSession([FromBody] StartWorkoutSessionRequest request, CancellationToken ct)
    {
        var result = await service.StartMySessionAsync(CurrentUserId(), request, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpPut("sessions/{id:guid}/sets")]
    public async Task<IActionResult> UpsertSets(Guid id, [FromBody] UpsertWorkoutSetLogsRequest request, CancellationToken ct)
    {
        var result = await service.UpsertMySessionSetsAsync(CurrentUserId(), id, request, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpPost("sessions/{id:guid}/complete")]
    public async Task<IActionResult> Complete(Guid id, [FromBody] CompleteWorkoutSessionRequest request, CancellationToken ct)
    {
        var result = await service.CompleteMySessionAsync(CurrentUserId(), id, request, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpDelete("sessions/{sessionId:guid}/sets/{setLogId:guid}")]
    public async Task<IActionResult> DeleteSet(Guid sessionId, Guid setLogId, CancellationToken ct)
    {
        var result = await service.DeleteMySetLogAsync(CurrentUserId(), sessionId, setLogId, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpGet("history")]
    public async Task<IActionResult> GetHistory([FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => Ok(await service.GetMyHistoryAsync(CurrentUserId(), page, pageSize, ct));

    [HttpGet("progress")]
    public async Task<IActionResult> GetProgress([FromQuery] string exerciseName = "", CancellationToken ct = default)
    {
        var result = await service.GetMyExerciseProgressAsync(CurrentUserId(), exerciseName, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    private Guid CurrentUserId()
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return Guid.TryParse(raw, out var id) ? id : Guid.Empty;
    }

    private IActionResult MapError<T>(WorkoutOperationResult<T> result) => result.ErrorCode switch
    {
        "not_found" => NotFound(new ProblemDetails { Title = "Not found.", Detail = result.ErrorMessage, Status = StatusCodes.Status404NotFound }),
        "validation_error" => BadRequest(ValidationProblemFactory.Create("Invalid request.", result.ErrorMessage, result.FieldErrors)),
        _ => BadRequest(ValidationProblemFactory.Create("Request failed.", result.ErrorMessage, result.FieldErrors))
    };
}
