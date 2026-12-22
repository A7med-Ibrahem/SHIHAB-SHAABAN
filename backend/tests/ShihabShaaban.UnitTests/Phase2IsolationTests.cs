using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Application.DTOs.Subscriptions;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Data;
using ShihabShaaban.Infrastructure.Services;

namespace ShihabShaaban.UnitTests;

public class Phase2IsolationTests
{
    private sealed class FixedEgyptClock(DateTime utcNow, DateOnly today) : IEgyptClock
    {
        public DateTime UtcNow { get; set; } = utcNow;
        public DateOnly Today { get; set; } = today;
    }

    private static AppDbContext CreateDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static (SubscriptionService service, FixedEgyptClock clock) CreateService(AppDbContext db, DateOnly? today = null)
    {
        var t = today ?? new DateOnly(2026, 12, 21);
        var clock = new FixedEgyptClock(new DateTime(2026, 12, 21, 10, 0, 0, DateTimeKind.Utc), t);
        return (new SubscriptionService(db, clock), clock);
    }

    private static User AddClient(AppDbContext db, string name, string email)
    {
        var now = DateTime.UtcNow;
        var user = new User { Id = Guid.NewGuid(), FullName = name, Email = email, NormalizedEmail = email.ToUpperInvariant(), PasswordHash = "x", Role = UserRole.Client, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now };
        db.Users.Add(user);
        db.SaveChanges();
        return user;
    }

    [Fact]
    public async Task ClientA_CannotSeeClientB_SubscriptionOrPayments()
    {
        using var db = CreateDb();
        var a = AddClient(db, "Client A", "a@test.com");
        var b = AddClient(db, "Client B", "b@test.com");
        var (svc, _) = CreateService(db);

        var subB = (await svc.CreateSubscriptionAsync(b.Id, new CreateSubscriptionRequest(null, "Plan B", new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 31), 500m, "coach private note"), CancellationToken.None)).Data!;
        var pay = await svc.CreatePaymentAsync(subB.Id, new CreatePaymentRequest(100m, new DateOnly(2026, 12, 21), PaymentMethod.Cash, "ref", "private pay note"), CancellationToken.None);
        Assert.True(pay.Succeeded);

        var viewA = await svc.GetMySubscriptionAsync(a.Id, CancellationToken.None);
        Assert.Null(viewA.Current);
        Assert.Empty(viewA.History);

        // also ensure direct list by client only returns that client's rows
        var listA = await svc.GetClientSubscriptionsAsync(a.Id, CancellationToken.None);
        var listB = await svc.GetClientSubscriptionsAsync(b.Id, CancellationToken.None);
        Assert.Empty(listA);
        Assert.Single(listB);
        Assert.Equal(b.Id, listB[0].ClientUserId);
    }

    [Fact]
    public async Task ClientView_NeverReturnsCoachNotes_VoidedPayments_OrPlanCatalog()
    {
        using var db = CreateDb();
        var client = AddClient(db, "Client A", "a@test.com");
        var (svc, _) = CreateService(db);

        // create a plan (catalog) - client view must not expose it
        await svc.CreatePlanAsync(new CreateSubscriptionPlanRequest("Catalog Plan", "secret desc", 30), CancellationToken.None);

        var sub = (await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(null, "Plan A", new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 31), 500m, "TOP SECRET COACH NOTE"), CancellationToken.None)).Data!;
        var pay1 = (await svc.CreatePaymentAsync(sub.Id, new CreatePaymentRequest(100m, new DateOnly(2026, 12, 20), PaymentMethod.Cash, "R1", "coach payment note"), CancellationToken.None)).Data!;
        var pay2 = (await svc.CreatePaymentAsync(sub.Id, new CreatePaymentRequest(50m, new DateOnly(2026, 12, 21), PaymentMethod.Cash, "R2", "to void"), CancellationToken.None)).Data!;
        var voidRes = await svc.VoidPaymentAsync(pay2.Id, new VoidPaymentRequest("mistake"), CancellationToken.None);
        Assert.True(voidRes.Succeeded);

        var view = await svc.GetMySubscriptionAsync(client.Id, CancellationToken.None);
        Assert.NotNull(view.Current);
        // no coach notes
        var json = System.Text.Json.JsonSerializer.Serialize(view);
        Assert.DoesNotContain("TOP SECRET COACH NOTE", json);
        Assert.DoesNotContain("coach payment note", json);
        Assert.DoesNotContain("mistake", json); // void reason
        Assert.DoesNotContain("secret desc", json); // plan catalog description
        Assert.DoesNotContain("\"notes\"", json);
        Assert.DoesNotContain("\"isVoided\"", json);
        Assert.DoesNotContain("\"voidReason\"", json);

        // only non-voided payment visible
        Assert.Single(view.Current!.Payments);
        Assert.Equal(pay1.Id, view.Current.Payments[0].Id);
    }
}
