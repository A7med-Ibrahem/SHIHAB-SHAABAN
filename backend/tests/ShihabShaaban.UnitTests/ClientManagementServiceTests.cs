using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Application.DTOs.Clients;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Auth;
using ShihabShaaban.Infrastructure.Data;
using ShihabShaaban.Infrastructure.Services;

namespace ShihabShaaban.UnitTests;

public class ClientManagementServiceTests
{
    private static AppDbContext CreateDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static ClientManagementService CreateService(AppDbContext db) => new(db, new PasswordHasherService(Microsoft.Extensions.Logging.Abstractions.NullLogger<PasswordHasherService>.Instance));

    [Fact]
    public async Task CreateClientAsync_CreatesClientUserAndProfile()
    {
        using var db = CreateDb();
        var service = CreateService(db);

        var result = await service.CreateClientAsync(new CreateClientRequest(
            "  Sara Ali  ",
            "  SARA@Example.com ",
            "TempPass123!",
            " 0100000000 ",
            new DateOnly(1998, 5, 1),
            " Female ",
            "  Notes  "), CancellationToken.None);

        Assert.True(result.Succeeded);
        Assert.NotNull(result.Client);
        Assert.Equal("Sara Ali", result.Client!.FullName);
        Assert.Equal("SARA@Example.com", result.Client.Email); // trimmed, original case preserved in Email field
        Assert.Equal("0100000000", result.Client.PhoneNumber);
        Assert.Equal("Female", result.Client.Gender);
        Assert.Equal("Notes", result.Client.CoachNotes);
        Assert.True(result.Client.IsActive);

        var user = await db.Users.Include(x => x.ClientProfile).SingleAsync();
        Assert.Equal(UserRole.Client, user.Role);
        Assert.True(user.IsActive);
        Assert.Equal("SARA@EXAMPLE.COM", user.NormalizedEmail);
        Assert.NotEqual("TempPass123!", user.PasswordHash);
        Assert.NotNull(user.ClientProfile);
    }

    [Fact]
    public async Task CreateClientAsync_RejectsDuplicateEmail()
    {
        using var db = CreateDb();
        db.Users.Add(new User { Id = Guid.NewGuid(), FullName = "Existing", Email = "a@b.com", NormalizedEmail = "A@B.COM", PasswordHash = "x", Role = UserRole.Client, IsActive = true, CreatedAtUtc = DateTime.UtcNow, UpdatedAtUtc = DateTime.UtcNow });
        await db.SaveChangesAsync();
        var service = CreateService(db);

        var result = await service.CreateClientAsync(new CreateClientRequest("New", "a@b.com", "TempPass123!", null, null, null, null), CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Equal("duplicate_email", result.ErrorCode);
    }

    [Fact]
    public async Task GetClientsAsync_FiltersSearchesAndPaginates()
    {
        using var db = CreateDb();
        var now = DateTime.UtcNow;
        db.Users.AddRange(
            new User { Id = Guid.NewGuid(), FullName = "Mona Ahmed", Email = "mona@test.com", NormalizedEmail = "MONA@TEST.COM", PasswordHash = "x", Role = UserRole.Client, IsActive = true, CreatedAtUtc = now.AddMinutes(-3), UpdatedAtUtc = now, ClientProfile = new ClientProfile { Id = Guid.NewGuid(), PhoneNumber = "111", CreatedAtUtc = now, UpdatedAtUtc = now } },
            new User { Id = Guid.NewGuid(), FullName = "Omar Ali", Email = "omar@test.com", NormalizedEmail = "OMAR@TEST.COM", PasswordHash = "x", Role = UserRole.Client, IsActive = false, CreatedAtUtc = now.AddMinutes(-2), UpdatedAtUtc = now, ClientProfile = new ClientProfile { Id = Guid.NewGuid(), PhoneNumber = "222", CreatedAtUtc = now, UpdatedAtUtc = now } },
            new User { Id = Guid.NewGuid(), FullName = "Coach", Email = "coach@test.com", NormalizedEmail = "COACH@TEST.COM", PasswordHash = "x", Role = UserRole.Coach, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now }
        );
        // Fix profile UserIds
        foreach (var u in db.Users.Local.Where(x => x.ClientProfile != null)) u.ClientProfile!.UserId = u.Id;
        await db.SaveChangesAsync();
        var service = CreateService(db);

        var all = await service.GetClientsAsync(new ClientListQuery(), CancellationToken.None);
        Assert.Equal(2, all.TotalCount); // coach excluded

        var activeOnly = await service.GetClientsAsync(new ClientListQuery(Status: "active"), CancellationToken.None);
        Assert.Single(activeOnly.Items);
        Assert.Equal("Mona Ahmed", activeOnly.Items[0].FullName);

        var searchByPhone = await service.GetClientsAsync(new ClientListQuery(Search: "222"), CancellationToken.None);
        Assert.Single(searchByPhone.Items);
        Assert.Equal("Omar Ali", searchByPhone.Items[0].FullName);

        var paged = await service.GetClientsAsync(new ClientListQuery(Page: 1, PageSize: 1, Sort: "newest"), CancellationToken.None);
        Assert.Equal(2, paged.TotalCount);
        Assert.Equal(2, paged.TotalPages);
        Assert.Single(paged.Items);
        Assert.Equal("Omar Ali", paged.Items[0].FullName); // newest
    }

    [Fact]
    public async Task UpdateClientAsync_UpdatesFieldsAndRejectsDuplicateEmail()
    {
        using var db = CreateDb();
        var now = DateTime.UtcNow;
        var id1 = Guid.NewGuid();
        var id2 = Guid.NewGuid();
        db.Users.AddRange(
            new User { Id = id1, FullName = "Client One", Email = "one@test.com", NormalizedEmail = "ONE@TEST.COM", PasswordHash = "x", Role = UserRole.Client, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now, ClientProfile = new ClientProfile { Id = Guid.NewGuid(), UserId = id1, CreatedAtUtc = now, UpdatedAtUtc = now } },
            new User { Id = id2, FullName = "Client Two", Email = "two@test.com", NormalizedEmail = "TWO@TEST.COM", PasswordHash = "x", Role = UserRole.Client, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now, ClientProfile = new ClientProfile { Id = Guid.NewGuid(), UserId = id2, CreatedAtUtc = now, UpdatedAtUtc = now } }
        );
        await db.SaveChangesAsync();
        var service = CreateService(db);

        var dup = await service.UpdateClientAsync(id1, new UpdateClientRequest("Client One", "two@test.com", null, null, null, null), CancellationToken.None);
        Assert.False(dup.Succeeded);
        Assert.Equal("duplicate_email", dup.ErrorCode);

        var ok = await service.UpdateClientAsync(id1, new UpdateClientRequest("  Client One Updated ", "one2@test.com", " 555 ", null, "Male", " note "), CancellationToken.None);
        Assert.True(ok.Succeeded);
        Assert.Equal("Client One Updated", ok.Client!.FullName);
        Assert.Equal("one2@test.com", ok.Client.Email);
        Assert.Equal("555", ok.Client.PhoneNumber);
        Assert.Equal("Male", ok.Client.Gender);
        Assert.Equal("note", ok.Client.CoachNotes);
    }

    [Fact]
    public async Task UpdateClientStatusAsync_DeactivatesAndRevokesRefreshTokens()
    {
        using var db = CreateDb();
        var now = DateTime.UtcNow;
        var id = Guid.NewGuid();
        db.Users.Add(new User { Id = id, FullName = "Client", Email = "c@test.com", NormalizedEmail = "C@TEST.COM", PasswordHash = "x", Role = UserRole.Client, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now, ClientProfile = new ClientProfile { Id = Guid.NewGuid(), UserId = id, CreatedAtUtc = now, UpdatedAtUtc = now } });
        db.RefreshTokens.Add(new RefreshToken { Id = Guid.NewGuid(), UserId = id, TokenHash = "hash", IssuedAtUtc = now, ExpiresAtUtc = now.AddDays(1) });
        await db.SaveChangesAsync();
        var service = CreateService(db);

        var result = await service.UpdateClientStatusAsync(id, false, CancellationToken.None);

        Assert.True(result.Succeeded);
        Assert.False(result.Client!.IsActive);
        var user = await db.Users.SingleAsync(x => x.Id == id);
        Assert.False(user.IsActive);
        var token = await db.RefreshTokens.SingleAsync();
        Assert.NotNull(token.RevokedAtUtc);
        Assert.Equal("account_deactivated", token.RevocationReason);
    }

    [Fact]
    public async Task GetClientByIdAsync_ReturnsNullForUnknownOrCoachUser()
    {
        using var db = CreateDb();
        var now = DateTime.UtcNow;
        var coachId = Guid.NewGuid();
        db.Users.Add(new User { Id = coachId, FullName = "Coach", Email = "coach@test.com", NormalizedEmail = "COACH@TEST.COM", PasswordHash = "x", Role = UserRole.Coach, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now });
        await db.SaveChangesAsync();
        var service = CreateService(db);

        Assert.Null(await service.GetClientByIdAsync(Guid.NewGuid(), CancellationToken.None));
        Assert.Null(await service.GetClientByIdAsync(coachId, CancellationToken.None));
    }

    [Fact]
    public async Task GetDashboardAsync_ReturnsOwnProfileAndCompletion_ForClient()
    {
        using var db = CreateDb();
        var now = DateTime.UtcNow;
        var id = Guid.NewGuid();
        db.Users.Add(new User
        {
            Id = id,
            FullName = "Sara Ali",
            Email = "sara@test.com",
            NormalizedEmail = "SARA@TEST.COM",
            PasswordHash = "x",
            Role = UserRole.Client,
            IsActive = true,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
            ClientProfile = new ClientProfile
            {
                Id = Guid.NewGuid(),
                UserId = id,
                PhoneNumber = "0100",
                DateOfBirth = null,
                Gender = null,
                CreatedAtUtc = now,
                UpdatedAtUtc = now
            }
        });
        await db.SaveChangesAsync();
        var service = CreateService(db);

        var dashboard = await service.GetDashboardAsync(id, CancellationToken.None);

        Assert.NotNull(dashboard);
        Assert.Equal(id, dashboard!.Profile.Id);
        Assert.Equal("Sara Ali", dashboard.Profile.FullName);
        Assert.Equal("sara@test.com", dashboard.Profile.Email);
        Assert.Equal("0100", dashboard.Profile.PhoneNumber);
        Assert.True(dashboard.Profile.IsActive);
        Assert.Equal(3, dashboard.ProfileCompletion.CompletedCount); // fullName, email, phone
        Assert.Equal(5, dashboard.ProfileCompletion.TotalCount);
        Assert.Equal(60, dashboard.ProfileCompletion.Percentage);
    }

    [Fact]
    public async Task GetDashboardAsync_ReturnsNull_ForUnknownOrCoachUser()
    {
        using var db = CreateDb();
        var now = DateTime.UtcNow;
        var coachId = Guid.NewGuid();
        db.Users.Add(new User { Id = coachId, FullName = "Coach", Email = "coach@test.com", NormalizedEmail = "COACH@TEST.COM", PasswordHash = "x", Role = UserRole.Coach, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now });
        await db.SaveChangesAsync();
        var service = CreateService(db);

        Assert.Null(await service.GetDashboardAsync(Guid.NewGuid(), CancellationToken.None));
        Assert.Null(await service.GetDashboardAsync(coachId, CancellationToken.None));
    }
}

