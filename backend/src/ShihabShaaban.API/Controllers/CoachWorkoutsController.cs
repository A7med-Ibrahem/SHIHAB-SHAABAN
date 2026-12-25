using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShihabShaaban.Application.Interfaces;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Route("api/v1/coach/workouts")]
[Authorize(Policy = "CoachOnly")]
public class CoachWorkoutsController(IWorkoutService service) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary(CancellationToken ct)
        => Ok(await service.GetCoachSummaryAsync(ct));
}
