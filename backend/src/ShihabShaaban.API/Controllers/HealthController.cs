using Microsoft.AspNetCore.Mvc;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Route("api/v1/health")]
public class HealthController : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult Get()
    {
        return Ok(new { status = "ok", timestampUtc = DateTime.UtcNow });
    }
}
