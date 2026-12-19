using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using ShihabShaaban.Application.DTOs.Contact;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Auth;
using ShihabShaaban.Infrastructure.Data;
using ShihabShaaban.Infrastructure.Services;

namespace ShihabShaaban.UnitTests;

public class PasswordHasherServiceTests
{
    [Fact]
    public void Hash_And_Verify_RoundTrip()
    {
        var hasher = new PasswordHasherService(Microsoft.Extensions.Logging.Abstractions.NullLogger<PasswordHasherService>.Instance);
        var hash = hasher.HashPassword("StrongPass!123");

        Assert.NotEqual("StrongPass!123", hash);
        Assert.True(hasher.VerifyPassword("StrongPass!123", hash));
        Assert.False(hasher.VerifyPassword("wrong-pass", hash));
    }
}

public class JwtTokenServiceTests
{
    [Fact]
    public void GenerateAccessToken_Returns_Token_And_Hash_Is_Deterministic()
    {
        var options = Options.Create(new JwtOptions
        {
            Issuer = "test-issuer",
            Audience = "test-audience",
            SigningKey = "DEV_ONLY_TEST_SIGNING_KEY_32_CHARS_MIN",
            AccessTokenMinutes = 15,
            RefreshTokenDays = 14
        });

        var service = new JwtTokenService(options);
        var user = new User
        {
            Id = Guid.NewGuid(),
            FullName = "Coach Test",
            Email = "coach@example.com",
            NormalizedEmail = "COACH@EXAMPLE.COM",
            Role = UserRole.Coach,
            IsActive = true
        };

        var (token, expiresAtUtc) = service.GenerateAccessToken(user);

        Assert.False(string.IsNullOrWhiteSpace(token));
        Assert.True(expiresAtUtc > DateTime.UtcNow);

        var refresh = service.GenerateRefreshToken();
        var hash1 = service.HashToken(refresh);
        var hash2 = service.HashToken(refresh);
        Assert.Equal(hash1, hash2);
        Assert.NotEqual(refresh, hash1);
    }
}

public class ContactMessageServiceTests
{
    private static AppDbContext CreateDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    [Fact]
    public async Task CreateAsync_Trims_And_Normalizes_And_Sets_New_Status()
    {
        using var db = CreateDb();
        var service = new ContactMessageService(db);

        var result = await service.CreateAsync(new CreateContactMessageRequest(
            "  Shihab Client  ",
            "  CLIENT@Example.com  ",
            "  01000000000  ",
            "  Coaching  ",
            "  I need help with a plan.  "), CancellationToken.None);

        Assert.Equal("Shihab Client", result.FullName);
        Assert.Equal("client@example.com", result.Email);
        Assert.Equal("01000000000", result.PhoneNumber);
        Assert.Equal("Coaching", result.Subject);
        Assert.Equal(ContactMessageStatus.New.ToString(), result.Status);

        var saved = await db.ContactMessages.SingleAsync();
        Assert.Equal("client@example.com", saved.Email);
        Assert.Equal(ContactMessageStatus.New, saved.Status);
    }

    [Fact]
    public async Task UpdateStatusAsync_Rejects_Invalid_Status()
    {
        using var db = CreateDb();
        db.ContactMessages.Add(new ContactMessage
        {
            Id = Guid.NewGuid(),
            FullName = "Test",
            Email = "test@example.com",
            Subject = "Subject",
            Message = "Message body",
            Status = ContactMessageStatus.New,
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        });
        await db.SaveChangesAsync();
        var id = db.ContactMessages.Single().Id;
        var service = new ContactMessageService(db);

        await Assert.ThrowsAsync<ArgumentException>(() => service.UpdateStatusAsync(id, "Nope", CancellationToken.None));
    }

    [Fact]
    public async Task UpdateStatusAsync_Updates_Status_When_Valid()
    {
        using var db = CreateDb();
        var id = Guid.NewGuid();
        db.ContactMessages.Add(new ContactMessage
        {
            Id = id,
            FullName = "Test",
            Email = "test@example.com",
            Subject = "Subject",
            Message = "Message body",
            Status = ContactMessageStatus.New,
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        });
        await db.SaveChangesAsync();
        var service = new ContactMessageService(db);

        var updated = await service.UpdateStatusAsync(id, "Replied", CancellationToken.None);

        Assert.NotNull(updated);
        Assert.Equal("Replied", updated!.Status);
    }

    [Fact]
    public async Task GetAsync_Filters_By_Status_And_Search()
    {
        using var db = CreateDb();
        db.ContactMessages.AddRange(
            new ContactMessage { Id = Guid.NewGuid(), FullName = "Ali", Email = "ali@example.com", Subject = "Plan", Message = "Hello there", Status = ContactMessageStatus.New, CreatedAtUtc = DateTime.UtcNow.AddMinutes(-2), UpdatedAtUtc = DateTime.UtcNow },
            new ContactMessage { Id = Guid.NewGuid(), FullName = "Sara", Email = "sara@example.com", Subject = "Question", Message = "Need help", Status = ContactMessageStatus.Read, CreatedAtUtc = DateTime.UtcNow.AddMinutes(-1), UpdatedAtUtc = DateTime.UtcNow }
        );
        await db.SaveChangesAsync();
        var service = new ContactMessageService(db);

        var result = await service.GetAsync(new ContactMessageQuery(Status: "New", Search: "ali", Sort: "newest", Page: 1, PageSize: 20), CancellationToken.None);

        Assert.Equal(1, result.TotalCount);
        Assert.Single(result.Items);
        Assert.Equal("Ali", result.Items[0].FullName);
    }

    [Fact]
    public async Task GetSummaryAsync_Returns_Status_Counts()
    {
        using var db = CreateDb();
        db.ContactMessages.AddRange(
            new ContactMessage { Id = Guid.NewGuid(), FullName = "A", Email = "a@a.com", Subject = "S", Message = "Message body", Status = ContactMessageStatus.New, CreatedAtUtc = DateTime.UtcNow, UpdatedAtUtc = DateTime.UtcNow },
            new ContactMessage { Id = Guid.NewGuid(), FullName = "B", Email = "b@b.com", Subject = "S", Message = "Message body", Status = ContactMessageStatus.New, CreatedAtUtc = DateTime.UtcNow, UpdatedAtUtc = DateTime.UtcNow },
            new ContactMessage { Id = Guid.NewGuid(), FullName = "C", Email = "c@c.com", Subject = "S", Message = "Message body", Status = ContactMessageStatus.Replied, CreatedAtUtc = DateTime.UtcNow, UpdatedAtUtc = DateTime.UtcNow }
        );
        await db.SaveChangesAsync();
        var service = new ContactMessageService(db);

        var summary = await service.GetSummaryAsync(CancellationToken.None);

        Assert.Equal(3, summary.Total);
        Assert.Equal(2, summary.New);
        Assert.Equal(0, summary.Read);
        Assert.Equal(1, summary.Replied);
        Assert.Equal(0, summary.Archived);
    }
}
