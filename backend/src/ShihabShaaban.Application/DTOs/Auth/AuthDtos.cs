using System.ComponentModel.DataAnnotations;

namespace ShihabShaaban.Application.DTOs.Auth;

public record LoginRequest(
    [Required, EmailAddress, MaxLength(256)] string Email,
    [Required, MinLength(8), MaxLength(128)] string Password);

public record RefreshRequest(string? RefreshToken);

public record AuthUserDto(
    Guid Id,
    string FullName,
    string Email,
    string Role,
    bool IsActive,
    bool MustChangePassword);

public record AuthResponse(
    string AccessToken,
    DateTime AccessTokenExpiresAtUtc,
    AuthUserDto User,
    string? RefreshToken = null);

public record ChangePasswordRequest(
    [Required, MaxLength(128)] string CurrentPassword,
    [Required, MinLength(8), MaxLength(128)] string NewPassword,
    [MaxLength(512)] string? RefreshToken = null);

public record ResetClientPasswordResponse(
    Guid ClientId,
    string TemporaryPassword);
