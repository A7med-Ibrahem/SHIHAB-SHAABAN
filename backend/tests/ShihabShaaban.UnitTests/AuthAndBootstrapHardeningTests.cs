using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using ShihabShaaban.Infrastructure.Auth;
using ShihabShaaban.Infrastructure.Bootstrap;
using ShihabShaaban.Application.DTOs.Auth;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Auth;
using ShihabShaaban.Infrastructure.Data;
using ShihabShaaban.Infrastructure.Services;

namespace ShihabShaaban.UnitTests;

public class AuthAndBootstrapHardeningTests
{
    private static AppDbContext CreateDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static PasswordHasherService CreateHasher() =>
        new(NullLogger<PasswordHasherService>.Instance);

    private static JwtTokenService CreateJwt() =>
        new(Options.Create(new JwtOptions
        {
            Issuer = "test-issuer",
            Audience = "test-audience",
            SigningKey = "DEV_ONLY_TEST_SIGNING_KEY_32_CHARS_MIN",
            AccessTokenMinutes = 15,
            RefreshTokenDays = 14
        }));

    [Fact]
    public void VerifyPassword_InvalidHash_ReturnsFalse_NotException()
    {
        var hasher = CreateHasher();
        // Not a valid ASP.NET Identity hash format.
        var ok = hasher.VerifyPassword("any-password", "not-a-valid-hash");
        Assert.False(ok);
    }

    [Fact]
    public async Task LoginAsync_ValidCredentials_ReturnsSuccess()
    {
        using var db = CreateDb();
        var hasher = CreateHasher();
        var password = "StrongPass!123";
        db.Users.Add(new User
        {
            Id = Guid.NewGuid(),
            FullName = "Coach",
            Email = "coach@test.local",
            NormalizedEmail = "COACH@TEST.LOCAL",
            PasswordHash = hasher.HashPassword(password),
            Role = UserRole.Coach,
            IsActive = true,
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        });
        await db.SaveChangesAsync();

        var service = new AuthService(db, CreateJwt(), hasher, Options.Create(new JwtOptions()));
        var result = await service.LoginAsync(new LoginRequest("coach@test.local", password), null, CancellationToken.None);

        Assert.True(result.Success);
        Assert.NotNull(result.Response);
        Assert.Equal("Coach", result.Response!.User.Role);
        Assert.False(string.IsNullOrWhiteSpace(result.Response.AccessToken));
        Assert.False(string.IsNullOrWhiteSpace(result.Response.RefreshToken));
    }

    [Fact]
    public async Task LoginAsync_InactiveUser_ReturnsInvalidCredentials()
    {
        using var db = CreateDb();
        var hasher = CreateHasher();
        var password = "StrongPass!123";
        db.Users.Add(new User
        {
            Id = Guid.NewGuid(),
            FullName = "Inactive Coach",
            Email = "inactive@test.local",
            NormalizedEmail = "INACTIVE@TEST.LOCAL",
            PasswordHash = hasher.HashPassword(password),
            Role = UserRole.Coach,
            IsActive = false,
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        });
        await db.SaveChangesAsync();

        var service = new AuthService(db, CreateJwt(), hasher, Options.Create(new JwtOptions()));
        var result = await service.LoginAsync(new LoginRequest("inactive@test.local", password), null, CancellationToken.None);

        Assert.False(result.Success);
        Assert.Equal("invalid_credentials", result.ErrorCode);
    }

    [Fact]
    public async Task LoginAsync_InvalidStoredHash_ReturnsInvalidCredentials_NotException()
    {
        using var db = CreateDb();
        var hasher = CreateHasher();
        db.Users.Add(new User
        {
            Id = Guid.NewGuid(),
            FullName = "Broken Hash",
            Email = "broken@test.local",
            NormalizedEmail = "BROKEN@TEST.LOCAL",
            PasswordHash = "NOT_A_VALID_HASH",
            Role = UserRole.Coach,
            IsActive = true,
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        });
        await db.SaveChangesAsync();

        var service = new AuthService(db, CreateJwt(), hasher, Options.Create(new JwtOptions()));
        var result = await service.LoginAsync(new LoginRequest("broken@test.local", "whatever"), null, CancellationToken.None);

        Assert.False(result.Success);
        Assert.Equal("invalid_credentials", result.ErrorCode);
    }

    [Fact]
    public void StartupValidation_MissingSigningKey_ThrowsClearMessage()
    {
        var options = new JwtOptions { Issuer = "i", Audience = "a", SigningKey = "" };
        var ex = Assert.Throws<InvalidOperationException>(() => StartupValidation.ValidateJwtOptions(options));
        Assert.Contains("Jwt__SigningKey", ex.Message);
    }

    [Fact]
    public void StartupValidation_ShortSigningKey_ThrowsClearMessage()
    {
        var options = new JwtOptions { Issuer = "i", Audience = "a", SigningKey = "too-short" };
        var ex = Assert.Throws<InvalidOperationException>(() => StartupValidation.ValidateJwtOptions(options));
        Assert.Contains("32 UTF-8 bytes", ex.Message);
    }

    [Fact]
    public async Task CreateCoach_Creates_WhenMissing()
    {
        using var db = CreateDb();
        var hasher = CreateHasher();
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Bootstrap:CoachEmail"] = "coach@prod.local",
            ["Bootstrap:CoachPassword"] = "Secret123!",
            ["Bootstrap:CoachFullName"] = "Coach"
        }).Build();

        var result = await CoachBootstrapper.CreateOrResetCoachAsync(config, db, hasher, NullLogger.Instance);

        Assert.True(result.Created);
        var user = await db.Users.SingleAsync(x => x.NormalizedEmail == "COACH@PROD.LOCAL");
        Assert.Equal(UserRole.Coach, user.Role);
        Assert.True(hasher.VerifyPassword("Secret123!", user.PasswordHash));
    }

    [Fact]
    public async Task CreateCoach_DoesNotResetPassword_WithoutForceFlag()
    {
        using var db = CreateDb();
        var hasher = CreateHasher();
        var config1 = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Bootstrap:CoachEmail"] = "coach@prod.local",
            ["Bootstrap:CoachPassword"] = "FirstPass123!",
        }).Build();
        await CoachBootstrapper.CreateOrResetCoachAsync(config1, db, hasher, NullLogger.Instance);

        var config2 = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Bootstrap:CoachEmail"] = "coach@prod.local",
            ["Bootstrap:CoachPassword"] = "SecondPass123!",
            ["Bootstrap:ForcePasswordReset"] = "false"
        }).Build();
        var result = await CoachBootstrapper.CreateOrResetCoachAsync(config2, db, hasher, NullLogger.Instance);

        Assert.True(result.NoOp);
        var user = await db.Users.SingleAsync();
        Assert.True(hasher.VerifyPassword("FirstPass123!", user.PasswordHash));
        Assert.False(hasher.VerifyPassword("SecondPass123!", user.PasswordHash));
    }

    [Fact]
    public async Task CreateCoach_ResetsPassword_WhenForceFlagTrue()
    {
        using var db = CreateDb();
        var hasher = CreateHasher();
        var config1 = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Bootstrap:CoachEmail"] = "coach@prod.local",
            ["Bootstrap:CoachPassword"] = "FirstPass123!",
        }).Build();
        await CoachBootstrapper.CreateOrResetCoachAsync(config1, db, hasher, NullLogger.Instance);

        var config2 = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Bootstrap:CoachEmail"] = "coach@prod.local",
            ["Bootstrap:CoachPassword"] = "SecondPass123!",
            ["Bootstrap:ForcePasswordReset"] = "true"
        }).Build();
        var result = await CoachBootstrapper.CreateOrResetCoachAsync(config2, db, hasher, NullLogger.Instance);

        Assert.True(result.PasswordReset);
        var user = await db.Users.SingleAsync();
        Assert.True(hasher.VerifyPassword("SecondPass123!", user.PasswordHash));
    }

    [Fact]
    public void ValidateProductionSecrets_ProductionWithPlaceholder_Throws()
    {
        var ex = Assert.Throws<InvalidOperationException>(() =>
            StartupValidation.ValidateProductionSecrets(
                "Production",
                "Server=db88291.public.databaseasp.net; Database=db88291; User Id=db88291; Password=PUT_DB_PASSWORD_HERE; Encrypt=True;"));

        Assert.Contains("PUT_DB_PASSWORD_HERE", ex.Message);
        Assert.Contains("appsettings.Production.json", ex.Message);
    }

    [Fact]
    public void ValidateProductionSecrets_ProductionWithRealValue_DoesNotThrow()
    {
        StartupValidation.ValidateProductionSecrets(
            "Production",
            "Server=db88291.public.databaseasp.net; Database=db88291; User Id=db88291; Password=REAL_VALUE_SET_ON_SERVER; Encrypt=True;");
    }

    [Fact]
    public void ValidateProductionSecrets_DevelopmentWithPlaceholder_DoesNotThrow()
    {
        StartupValidation.ValidateProductionSecrets(
            "Development",
            "Server=.;Database=x;Password=PUT_DB_PASSWORD_HERE;");
    }
}



