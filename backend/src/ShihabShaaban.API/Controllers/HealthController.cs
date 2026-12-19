using System.Reflection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Infrastructure.Data;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Route("api/v1/health")]
public class HealthController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult Get()
    {
        var assembly = typeof(Program).Assembly;
        var version = assembly.GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion
            ?? assembly.GetName().Version?.ToString()
            ?? "unknown";

        // Build time from the assembly file as a simple, dependency-free indicator.
        string? buildTimeUtc = null;
        try
        {
            var location = assembly.Location;
            if (!string.IsNullOrWhiteSpace(location) && System.IO.File.Exists(location))
            {
                buildTimeUtc = System.IO.File.GetLastWriteTimeUtc(location).ToString("O");
            }
        }
        catch
        {
            // Best-effort only.
        }

        return Ok(new
        {
            status = "ok",
            timestampUtc = DateTime.UtcNow,
            version,
            buildTimeUtc
        });
    }

    [HttpGet("db")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
    public async Task<IActionResult> GetDb(CancellationToken ct)
    {
        try
        {
            var canConnect = await db.Database.CanConnectAsync(ct);
            if (canConnect)
            {
                return Ok(new { status = "ok", database = "connected", timestampUtc = DateTime.UtcNow });
            }

            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                new { status = "degraded", database = "unreachable", timestampUtc = DateTime.UtcNow });
        }
        catch
        {
            // No details exposed (connection string / exception text may contain secrets).
            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                new { status = "degraded", database = "error", timestampUtc = DateTime.UtcNow });
        }
    }
}
