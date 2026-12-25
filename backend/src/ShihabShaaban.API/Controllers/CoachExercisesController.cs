using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShihabShaaban.Application.DTOs.Workouts;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Route("api/v1/coach/exercises")]
[Authorize(Policy = "CoachOnly")]
public class CoachExercisesController(IWorkoutService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get([FromQuery] string? search, [FromQuery] MuscleGroup? muscleGroup, [FromQuery] bool includeArchived = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => Ok(await service.GetExercisesAsync(new ExerciseListQuery(search, muscleGroup, includeArchived, page, pageSize), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateExerciseRequest request, CancellationToken ct)
    {
        var result = await service.CreateExerciseAsync(request, ct);
        return result.Succeeded ? Created($"/api/v1/coach/exercises/{result.Data!.Id}", result.Data) : MapError(result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateExerciseRequest request, CancellationToken ct)
    {
        var result = await service.UpdateExerciseAsync(id, request, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpPatch("{id:guid}/active")]
    public async Task<IActionResult> SetActive(Guid id, [FromBody] SetExerciseActiveRequest request, CancellationToken ct)
    {
        var result = await service.SetExerciseActiveAsync(id, request.IsActive, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpPost("bulk")]
    public async Task<IActionResult> Bulk([FromBody] BulkCreateExercisesRequest request, CancellationToken ct)
    {
        var result = await service.BulkCreateExercisesAsync(request, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    private IActionResult MapError<T>(WorkoutOperationResult<T> result) => result.ErrorCode switch
    {
        "not_found" => NotFound(new ProblemDetails { Title = "Not found.", Detail = result.ErrorMessage, Status = StatusCodes.Status404NotFound }),
        "validation_error" => BadRequest(ValidationProblemFactory.Create("Invalid request.", result.ErrorMessage, result.FieldErrors)),
        _ => BadRequest(ValidationProblemFactory.Create("Request failed.", result.ErrorMessage, result.FieldErrors))
    };
}
