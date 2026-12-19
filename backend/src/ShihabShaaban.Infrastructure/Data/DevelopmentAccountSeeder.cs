using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Infrastructure.Data;

/// <summary>
/// Creates the local Development-only Coach and Client accounts. Existing users are never
/// modified: their passwords, roles, and active state are left untouched.
/// </summary>
public sealed class DevelopmentAccountSeeder(
    AppDbContext db,
    IPasswordHasher passwordHasher,
    ILogger<DevelopmentAccountSeeder> logger)
{
    public async Task SeedAsync(IConfiguration configuration, bool isDevelopment, CancellationToken ct = default)
    {
        var allowNonDevelopment = configuration.GetValue<bool>("DevelopmentAccounts:AllowNonDevelopmentSeed");
        if (!isDevelopment && !allowNonDevelopment)
        {
            logger.LogInformation("Development account seed skipped because the environment is not Development.");
            return;
        }

        var coach = ReadAccount(configuration, "Coach");
        var client = ReadAccount(configuration, "Client");

        if (coach is null && client is null)
        {
            logger.LogInformation("Development account seed skipped: no DevelopmentAccounts configuration found.");
            return;
        }

        var now = DateTime.UtcNow;
        var changed = false;

        if (coach is not null)
        {
            changed |= await SeedUserAsync(coach, UserRole.Coach, ensureClientProfile: false, now, ct);
        }

        if (client is not null)
        {
            changed |= await SeedUserAsync(client, UserRole.Client, ensureClientProfile: true, now, ct);
        }

        if (changed)
        {
            await db.SaveChangesAsync(ct);
        }
    }

    private async Task<bool> SeedUserAsync(
        SeedAccount account,
        UserRole role,
        bool ensureClientProfile,
        DateTime now,
        CancellationToken ct)
    {
        var normalizedEmail = account.Email.Trim().ToUpperInvariant();
        var existing = await db.Users
            .Include(x => x.ClientProfile)
            .FirstOrDefaultAsync(x => x.NormalizedEmail == normalizedEmail, ct);

        if (existing is not null)
        {
            if (existing.Role != role)
            {
                logger.LogWarning(
                    "Development {Role} seed skipped: {Email} already exists with role {ExistingRole}. Existing user was not modified.",
                    role,
                    account.Email,
                    existing.Role);
                return false;
            }

            logger.LogInformation(
                "Development {Role} seed skipped: {Email} already exists. Existing password was not reset.",
                role,
                account.Email);

            if (!ensureClientProfile || existing.ClientProfile is not null)
            {
                return false;
            }

            db.ClientProfiles.Add(new ClientProfile
            {
                Id = Guid.NewGuid(),
                UserId = existing.Id,
                CreatedAtUtc = now,
                UpdatedAtUtc = now
            });
            logger.LogInformation("Development client profile created for {Email}.", account.Email);
            return true;
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            FullName = account.FullName,
            Email = account.Email,
            NormalizedEmail = normalizedEmail,
            PasswordHash = passwordHasher.HashPassword(account.Password),
            Role = role,
            IsActive = true,
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };

        db.Users.Add(user);

        if (ensureClientProfile)
        {
            db.ClientProfiles.Add(new ClientProfile
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                CreatedAtUtc = now,
                UpdatedAtUtc = now
            });
        }

        logger.LogInformation("Development {Role} account seeded for {Email}.", role, account.Email);
        return true;
    }

    private SeedAccount? ReadAccount(IConfiguration configuration, string role)
    {
        var section = configuration.GetSection($"DevelopmentAccounts:{role}");
        var email = section["Email"];
        var password = section["Password"];

        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
        {
            logger.LogInformation(
                "Development {Role} seed skipped: DevelopmentAccounts:{Role}:Email/Password not configured.",
                role,
                role);
            return null;
        }

        var fullName = section["FullName"];
        if (string.IsNullOrWhiteSpace(fullName))
        {
            fullName = $"Development {role}";
        }

        return new SeedAccount(email.Trim(), password, fullName.Trim());
    }

    private sealed record SeedAccount(string Email, string Password, string FullName);
}
