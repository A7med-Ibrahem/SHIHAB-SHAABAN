using ShihabShaaban.Application.DTOs.Auth;

namespace ShihabShaaban.Application.Interfaces;

public interface IAuthService
{
    Task<AuthResult> LoginAsync(LoginRequest request, string? ipAddress, CancellationToken ct);
    Task<AuthResult> RefreshAsync(string refreshToken, string? ipAddress, CancellationToken ct);
    Task LogoutAsync(string refreshToken, CancellationToken ct);
    Task<AuthUserDto?> GetCurrentUserAsync(Guid userId, CancellationToken ct);
    Task<PasswordOperationResult> ChangePasswordAsync(
        Guid userId,
        ChangePasswordRequest request,
        CancellationToken ct);
}

public record AuthResult(bool Success, AuthResponse? Response = null, string? ErrorCode = null, string? ErrorMessage = null);
