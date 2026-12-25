using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShihabShaaban.Application.DTOs.Workouts;
using ShihabShaaban.Application.Interfaces;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Route("api/v1/coach/workout-templates")]
[Authorize(Policy = "CoachOnly")]
public class CoachWorkoutTemplatesController(IWorkoutService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get([FromQuery] string? search, [FromQuery] bool includeArchived = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => Ok(await service.GetTemplatesAsync(search, includeArchived, page, pageSize, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetTemplateAsync(id, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateWorkoutTemplateRequest request, CancellationToken ct)
    {
        var result = await service.CreateTemplateAsync(request, ct);
        return result.Succeeded ? Created($"/api/v1/coach/workout-templates/{result.Data!.Id}", result.Data) : MapError(result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateWorkoutTemplateRequest request, CancellationToken ct)
    {
        var result = await service.UpdateTemplateAsync(id, request, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpPatch("{id:guid}/active")]
    public async Task<IActionResult> SetActive(Guid id, [FromBody] SetTemplateActiveRequest request, CancellationToken ct)
    {
        var result = await service.SetTemplateActiveAsync(id, request.IsActive, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    [HttpPost("{id:guid}/duplicate")]
    public async Task<IActionResult> Duplicate(Guid id, CancellationToken ct)
    {
        var result = await service.DuplicateTemplateAsync(id, ct);
        return result.Succeeded ? Ok(result.Data) : MapError(result);
    }

    private IActionResult MapError<T>(WorkoutOperationResult<T> result) => result.ErrorCode switch
    {
        "not_found" => NotFound(new ProblemDetails { Title = "Not found.", Detail = result.ErrorMessage, Status = StatusCodes.Status404NotFound }),
        "validation_error" => BadRequest(ValidationProblemFactory.Create("Invalid request.", result.ErrorMessage, result.FieldErrors)),
        _ => BadRequest(ValidationProblemFactory.Create("Request failed.", result.ErrorMessage, result.FieldErrors))
    };
}
