using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Data;

namespace ShihabShaaban.Infrastructure.Bootstrap;

public static class CoachBootstrapper
{
    public sealed record CreateCoachResult(bool Created, bool PasswordReset, bool NoOp, string Email);

    public static async Task<CreateCoachResult> CreateOrResetCoachAsync(
        IConfiguration config,
        AppDbContext db,
        IPasswordHasher passwordHasher,
        ILogger logger,
        CancellationToken ct = default)
    {
        var email = (config["Bootstrap:CoachEmail"] ?? string.Empty).Trim();
        var password = config["Bootstrap:CoachPassword"] ?? string.Empty;
        var fullName = (config["Bootstrap:CoachFullName"] ?? string.Empty).Trim();
        var forcePasswordReset = config.GetValue<bool>("Bootstrap:ForcePasswordReset");

        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
        {
            throw new InvalidOperationException(
                "Create-coach requires Bootstrap:CoachEmail and Bootstrap:CoachPassword (env vars Bootstrap__CoachEmail, Bootstrap__CoachPassword).");
        }

        if (string.IsNullOrWhiteSpace(fullName)) fullName = "Coach";

        var normalizedEmail = email.ToUpperInvariant();
        var existing = await db.Users.FirstOrDefaultAsync(x => x.NormalizedEmail == normalizedEmail, ct);

        if (existing is null)
        {
            var now = DateTime.UtcNow;
            db.Users.Add(new ShihabShaaban.Domain.Entities.User
            {
                Id = Guid.NewGuid(),
                FullName = fullName,
                Email = email,
                NormalizedEmail = normalizedEmail,
                PasswordHash = passwordHasher.HashPassword(password),
                Role = UserRole.Coach,
                IsActive = true,
                CreatedAtUtc = now,
                UpdatedAtUtc = now
            });
            await db.SaveChangesAsync(ct);
            logger.LogInformation("Create-coach: coach account created for {Email}.", email);
            return new CreateCoachResult(true, false, false, email);
        }

        if (existing.Role != UserRole.Coach)
        {
            throw new InvalidOperationException("Create-coach aborted: an existing user with this email has a different role. No changes were made.");
        }

        if (forcePasswordReset)
        {
            existing.PasswordHash = passwordHasher.HashPassword(password);
            existing.UpdatedAtUtc = DateTime.UtcNow;
            existing.IsActive = true;
            if (!string.IsNullOrWhiteSpace(fullName)) existing.FullName = fullName;
            await db.SaveChangesAsync(ct);
            logger.LogInformation("Create-coach: existing coach password reset for {Email} (Bootstrap:ForcePasswordReset=true).", email);
            return new CreateCoachResult(false, true, false, email);
        }

        logger.LogInformation("Create-coach: coach account already exists for {Email}. No changes made (set Bootstrap:ForcePasswordReset=true to reset password).", email);
        return new CreateCoachResult(false, false, true, email);
    }
}


