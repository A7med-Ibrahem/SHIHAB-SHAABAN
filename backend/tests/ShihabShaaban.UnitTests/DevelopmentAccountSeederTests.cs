using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Auth;
using ShihabShaaban.Infrastructure.Data;

namespace ShihabShaaban.UnitTests;

public class DevelopmentAccountSeederTests
{
    private const string CoachEmail = "coach@shihab.local";
    private const string ClientEmail = "client@shihab.local";

    [Fact]
    public async Task SeedAsync_CreatesBothAccounts_WithHashedPasswords_AndMinimalClientProfile()
    {
        using var db = CreateDb();
        var hasher = new PasswordHasherService(Microsoft.Extensions.Logging.Abstractions.NullLogger<PasswordHasherService>.Instance);
        var seeder = CreateSeeder(db, hasher);
        var coachPassword = Guid.NewGuid().ToString("N");
        var clientPassword = Guid.NewGuid().ToString("N");

        await seeder.SeedAsync(
            CreateConfig(coachPassword, clientPassword),
            isDevelopment: true,
            CancellationToken.None);

        var users = await db.Users.ToListAsync();
        Assert.Equal(2, users.Count);

        var coach = users.Single(x => x.Email == CoachEmail);
        var client = users.Single(x => x.Email == ClientEmail);
        Assert.Equal(UserRole.Coach, coach.Role);
        Assert.Equal(UserRole.Client, client.Role);
        Assert.True(coach.IsActive);
        Assert.True(client.IsActive);
        Assert.Equal(CoachEmail.ToUpperInvariant(), coach.NormalizedEmail);
        Assert.Equal(ClientEmail.ToUpperInvariant(), client.NormalizedEmail);
        Assert.NotEqual(coachPassword, coach.PasswordHash);
        Assert.NotEqual(clientPassword, client.PasswordHash);
        Assert.True(hasher.VerifyPassword(coachPassword, coach.PasswordHash));
        Assert.True(hasher.VerifyPassword(clientPassword, client.PasswordHash));

        var profile = await db.ClientProfiles.SingleAsync();
        Assert.Equal(client.Id, profile.UserId);
        Assert.Null(profile.PhoneNumber);
        Assert.Null(profile.DateOfBirth);
        Assert.Null(profile.Gender);
        Assert.Null(profile.CoachNotes);
    }

    [Fact]
    public async Task SeedAsync_IsIdempotent_AndNeverResetsExistingPasswords()
    {
        using var db = CreateDb();
        var hasher = new PasswordHasherService(Microsoft.Extensions.Logging.Abstractions.NullLogger<PasswordHasherService>.Instance);
        var seeder = CreateSeeder(db, hasher);
        var firstCoachPassword = Guid.NewGuid().ToString("N");
        var firstClientPassword = Guid.NewGuid().ToString("N");
        var secondCoachPassword = Guid.NewGuid().ToString("N");
        var secondClientPassword = Guid.NewGuid().ToString("N");

        await seeder.SeedAsync(
            CreateConfig(firstCoachPassword, firstClientPassword),
            isDevelopment: true,
            CancellationToken.None);
        await seeder.SeedAsync(
            CreateConfig(secondCoachPassword, secondClientPassword),
            isDevelopment: true,
            CancellationToken.None);

        Assert.Equal(2, await db.Users.CountAsync());
        Assert.Single(await db.ClientProfiles.ToListAsync());

        var coach = await db.Users.SingleAsync(x => x.Email == CoachEmail);
        var client = await db.Users.SingleAsync(x => x.Email == ClientEmail);
        Assert.True(hasher.VerifyPassword(firstCoachPassword, coach.PasswordHash));
        Assert.False(hasher.VerifyPassword(secondCoachPassword, coach.PasswordHash));
        Assert.True(hasher.VerifyPassword(firstClientPassword, client.PasswordHash));
        Assert.False(hasher.VerifyPassword(secondClientPassword, client.PasswordHash));
    }

    [Fact]
    public async Task SeedAsync_OutsideDevelopment_CreatesNoAccounts()
    {
        using var db = CreateDb();
        var seeder = CreateSeeder(db, new PasswordHasherService(Microsoft.Extensions.Logging.Abstractions.NullLogger<PasswordHasherService>.Instance));

        await seeder.SeedAsync(
            CreateConfig(Guid.NewGuid().ToString("N"), Guid.NewGuid().ToString("N")),
            isDevelopment: false,
            CancellationToken.None);

        Assert.Empty(await db.Users.ToListAsync());
        Assert.Empty(await db.ClientProfiles.ToListAsync());
    }

    private static AppDbContext CreateDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static DevelopmentAccountSeeder CreateSeeder(AppDbContext db, PasswordHasherService hasher) =>
        new(db, hasher, NullLogger<DevelopmentAccountSeeder>.Instance);

    private static IConfiguration CreateConfig(string coachPassword, string clientPassword) =>
        new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["DevelopmentAccounts:Coach:Email"] = CoachEmail,
                ["DevelopmentAccounts:Coach:Password"] = coachPassword,
                ["DevelopmentAccounts:Coach:FullName"] = "Development Coach",
                ["DevelopmentAccounts:Client:Email"] = ClientEmail,
                ["DevelopmentAccounts:Client:Password"] = clientPassword,
                ["DevelopmentAccounts:Client:FullName"] = "Development Client"
            })
            .Build();
}

