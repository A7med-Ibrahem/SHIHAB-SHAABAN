using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using ShihabShaaban.Application.DTOs.Auth;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Infrastructure.Auth;
using ShihabShaaban.Infrastructure.Data;

namespace ShihabShaaban.Infrastructure.Services;

public class AuthService(
    AppDbContext db,
    IJwtTokenService jwt,
    IPasswordHasher passwordHasher,
    IOptions<JwtOptions> jwtOptions) : IAuthService
{
    private readonly JwtOptions _jwtOptions = jwtOptions.Value;

    public async Task<AuthResult> LoginAsync(LoginRequest request, string? ipAddress, CancellationToken ct)
    {
        var normalizedEmail = NormalizeEmail(request.Email);
        var user = await db.Users.FirstOrDefaultAsync(x => x.NormalizedEmail == normalizedEmail, ct);

        // Generic failure to avoid account enumeration.
        if (user is null || !user.IsActive || !passwordHasher.VerifyPassword(request.Password, user.PasswordHash))
        {
            return new AuthResult(false, ErrorCode: "invalid_credentials", ErrorMessage: "Invalid email or password.");
        }

        user.LastLoginAtUtc = DateTime.UtcNow;
        user.UpdatedAtUtc = DateTime.UtcNow;

        var (accessToken, expiresAt) = jwt.GenerateAccessToken(user);
        var refreshToken = jwt.GenerateRefreshToken();
        var refreshEntity = new RefreshToken
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            TokenHash = jwt.HashToken(refreshToken),
            IssuedAtUtc = DateTime.UtcNow,
            ExpiresAtUtc = DateTime.UtcNow.AddDays(_jwtOptions.RefreshTokenDays)
        };

        db.RefreshTokens.Add(refreshEntity);
        await db.SaveChangesAsync(ct);

        return new AuthResult(true, new AuthResponse(accessToken, expiresAt, MapUser(user), refreshToken));
    }

    public async Task<AuthResult> RefreshAsync(string refreshToken, string? ipAddress, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(refreshToken))
            return new AuthResult(false, ErrorCode: "invalid_refresh", ErrorMessage: "Refresh token is invalid.");

        var hash = jwt.HashToken(refreshToken);
        var existing = await db.RefreshTokens.Include(x => x.User)
            .FirstOrDefaultAsync(x => x.TokenHash == hash, ct);

        if (existing is null)
            return new AuthResult(false, ErrorCode: "invalid_refresh", ErrorMessage: "Refresh token is invalid.");

        if (existing.RevokedAtUtc != null)
        {
            // Reuse detected: revoke active tokens for this user as a defensive measure.
            var active = await db.RefreshTokens
                .Where(x => x.UserId == existing.UserId && x.RevokedAtUtc == null && x.ExpiresAtUtc > DateTime.UtcNow)
                .ToListAsync(ct);
            foreach (var t in active)
            {
                t.RevokedAtUtc = DateTime.UtcNow;
                t.RevocationReason = "refresh_token_reuse_detected";
            }
            await db.SaveChangesAsync(ct);
            return new AuthResult(false, ErrorCode: "invalid_refresh", ErrorMessage: "Refresh token is invalid.");
        }

        if (existing.ExpiresAtUtc <= DateTime.UtcNow)
            return new AuthResult(false, ErrorCode: "invalid_refresh", ErrorMessage: "Refresh token is invalid.");

        if (!existing.User.IsActive)
            return new AuthResult(false, ErrorCode: "account_disabled", ErrorMessage: "Account is disabled.");

        var newRefresh = jwt.GenerateRefreshToken();
        var newHash = jwt.HashToken(newRefresh);

        existing.RevokedAtUtc = DateTime.UtcNow;
        existing.ReplacedByTokenHash = newHash;
        existing.RevocationReason = "rotated";

        var replacement = new RefreshToken
        {
            Id = Guid.NewGuid(),
            UserId = existing.UserId,
            TokenHash = newHash,
            IssuedAtUtc = DateTime.UtcNow,
            ExpiresAtUtc = DateTime.UtcNow.AddDays(_jwtOptions.RefreshTokenDays)
        };
        db.RefreshTokens.Add(replacement);

        existing.User.UpdatedAtUtc = DateTime.UtcNow;
        var (accessToken, expiresAt) = jwt.GenerateAccessToken(existing.User);
        await db.SaveChangesAsync(ct);

        return new AuthResult(true, new AuthResponse(accessToken, expiresAt, MapUser(existing.User), newRefresh));
    }

    public async Task LogoutAsync(string refreshToken, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(refreshToken)) return;
        var hash = jwt.HashToken(refreshToken);
        var existing = await db.RefreshTokens.FirstOrDefaultAsync(x => x.TokenHash == hash, ct);
        if (existing is null || existing.RevokedAtUtc != null) return;
        existing.RevokedAtUtc = DateTime.UtcNow;
        existing.RevocationReason = "logout";
        await db.SaveChangesAsync(ct);
    }

    public async Task<AuthUserDto?> GetCurrentUserAsync(Guid userId, CancellationToken ct)
    {
        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(x => x.Id == userId, ct);
        if (user is null || !user.IsActive) return null;
        return MapUser(user);
    }

    public async Task<PasswordOperationResult> ChangePasswordAsync(
        Guid userId,
        ChangePasswordRequest request,
        CancellationToken ct)
    {
        var user = await db.Users.FirstOrDefaultAsync(x => x.Id == userId && x.IsActive, ct);
        if (user is null)
            return new PasswordOperationResult(false, ErrorCode: "account_disabled", ErrorMessage: "Account is not active.");

        if (string.IsNullOrWhiteSpace(request.CurrentPassword) || string.IsNullOrWhiteSpace(request.NewPassword))
            return new PasswordOperationResult(false, ErrorCode: "validation_error", ErrorMessage: "Both password fields are required.");

        if (request.NewPassword.Length is < 8 or > 128)
            return new PasswordOperationResult(false, ErrorCode: "validation_error", ErrorMessage: "New password must be between 8 and 128 characters.");

        if (!passwordHasher.VerifyPassword(request.CurrentPassword, user.PasswordHash))
            return new PasswordOperationResult(false, ErrorCode: "invalid_current_password", ErrorMessage: "Current password is incorrect.");

        if (passwordHasher.VerifyPassword(request.NewPassword, user.PasswordHash))
            return new PasswordOperationResult(false, ErrorCode: "same_password", ErrorMessage: "Choose a different password.");

        var now = DateTime.UtcNow;
        user.PasswordHash = passwordHasher.HashPassword(request.NewPassword);
        user.MustChangePassword = false;
        user.UpdatedAtUtc = now;

        // Keep only the caller's current refresh token, when supplied.
        var keepHash = string.IsNullOrWhiteSpace(request.RefreshToken) ? null : jwt.HashToken(request.RefreshToken);
        var active = await db.RefreshTokens
            .Where(x => x.UserId == userId && x.RevokedAtUtc == null && x.ExpiresAtUtc > now)
            .ToListAsync(ct);
        foreach (var token in active)
        {
            if (keepHash is not null && string.Equals(token.TokenHash, keepHash, StringComparison.Ordinal))
                continue;
            token.RevokedAtUtc = now;
            token.RevocationReason = "password_changed";
        }

        await db.SaveChangesAsync(ct);
        return new PasswordOperationResult(true);
    }

    public static string NormalizeEmail(string email) => email.Trim().ToUpperInvariant();

    private static AuthUserDto MapUser(User user) =>
        new(user.Id, user.FullName, user.Email, user.Role.ToString(), user.IsActive, user.MustChangePassword);
}
