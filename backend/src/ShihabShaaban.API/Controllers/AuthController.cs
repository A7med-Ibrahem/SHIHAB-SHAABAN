using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using ShihabShaaban.Application.DTOs.Auth;
using ShihabShaaban.Application.Interfaces;

namespace ShihabShaaban.API.Controllers;

[ApiController]
[Route("api/v1/auth")]
public class AuthController(IAuthService authService) : ControllerBase
{
    [HttpPost("login")]
    [EnableRateLimiting("auth-login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken ct)
    {
        var result = await authService.LoginAsync(request, HttpContext.Connection.RemoteIpAddress?.ToString(), ct);
        if (!result.Success || result.Response is null)
        {
            return Unauthorized(new ProblemDetails
            {
                Title = "Authentication failed.",
                Detail = "Invalid email or password.",
                Status = StatusCodes.Status401Unauthorized
            });
        }

        return Ok(result.Response);
    }

    [HttpPost("refresh")]
    [EnableRateLimiting("auth-refresh")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Refresh([FromBody] RefreshRequest request, CancellationToken ct)
    {
        var refreshToken = request.RefreshToken;
        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            return Unauthorized(new ProblemDetails { Title = "Invalid refresh token.", Status = StatusCodes.Status401Unauthorized });
        }

        var result = await authService.RefreshAsync(refreshToken, HttpContext.Connection.RemoteIpAddress?.ToString(), ct);
        if (!result.Success || result.Response is null)
        {
            return Unauthorized(new ProblemDetails { Title = "Invalid refresh token.", Status = StatusCodes.Status401Unauthorized });
        }

        return Ok(result.Response);
    }

    [HttpPost("logout")]
    [EnableRateLimiting("auth-logout")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Logout([FromBody] RefreshRequest request, CancellationToken ct)
    {
        if (!string.IsNullOrWhiteSpace(request.RefreshToken))
        {
            await authService.LogoutAsync(request.RefreshToken, ct);
        }
        return NoContent();
    }

    [HttpPost("change-password")]
    [Authorize]
    [EnableRateLimiting("auth-change-password")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request, CancellationToken ct)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdValue, out var userId))
        {
            return Unauthorized(new ProblemDetails { Title = "Unauthorized.", Status = StatusCodes.Status401Unauthorized });
        }

        var result = await authService.ChangePasswordAsync(userId, request, ct);
        if (result.Succeeded) return NoContent();

        var status = result.ErrorCode == "account_disabled"
            ? StatusCodes.Status401Unauthorized
            : StatusCodes.Status400BadRequest;

        return Problem(
            title: "Password could not be changed.",
            detail: result.ErrorMessage,
            statusCode: status);
    }

    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(AuthUserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Me(CancellationToken ct)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdValue, out var userId))
        {
            return Unauthorized(new ProblemDetails { Title = "Unauthorized.", Status = StatusCodes.Status401Unauthorized });
        }

        var user = await authService.GetCurrentUserAsync(userId, ct);
        if (user is null)
        {
            return Unauthorized(new ProblemDetails { Title = "Unauthorized.", Status = StatusCodes.Status401Unauthorized });
        }

        return Ok(user);
    }
}
