using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Application.DTOs.Subscriptions;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Data;
using ShihabShaaban.Infrastructure.Services;

namespace ShihabShaaban.UnitTests;

public class Phase2SubscriptionServiceTests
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

    private static User AddClient(AppDbContext db, string name = "Client One", string email = "client1@test.com")
    {
        var now = DateTime.UtcNow;
        var user = new User { Id = Guid.NewGuid(), FullName = name, Email = email, NormalizedEmail = email.ToUpperInvariant(), PasswordHash = "x", Role = UserRole.Client, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now };
        db.Users.Add(user);
        db.SaveChanges();
        return user;
    }

    [Fact]
    public async Task CreatePlan_HasNoPrice_AndCanBeArchived()
    {
        using var db = CreateDb();
        var (svc, _) = CreateService(db);

        var created = await svc.CreatePlanAsync(new CreateSubscriptionPlanRequest("  Monthly Coaching  ", " desc ", 30), CancellationToken.None);
        Assert.True(created.Succeeded);
        Assert.Equal("Monthly Coaching", created.Data!.Name);
        Assert.Equal(30, created.Data.DefaultDurationDays);
        Assert.True(created.Data.IsActive);
        // no price field exists on DTO by design (compile-time guarantee) - also ensure name/desc only

        var archived = await svc.SetPlanActiveAsync(created.Data.Id, false, CancellationToken.None);
        Assert.True(archived.Succeeded);
        Assert.False(archived.Data!.IsActive);

        var restored = await svc.SetPlanActiveAsync(created.Data.Id, true, CancellationToken.None);
        Assert.True(restored.Data!.IsActive);
    }

    [Fact]
    public async Task CreateSubscription_UsesPlanSnapshot_AndCustomPrice()
    {
        using var db = CreateDb();
        var client = AddClient(db);
        var (svc, _) = CreateService(db);

        var plan = (await svc.CreatePlanAsync(new CreateSubscriptionPlanRequest("Plan A", null, 30), CancellationToken.None)).Data!;
        var sub = await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(plan.Id, null, new DateOnly(2026, 12, 1), null, 1500m, "note"), CancellationToken.None);

        Assert.True(sub.Succeeded);
        Assert.Equal("Plan A", sub.Data!.PlanName);
        Assert.Equal(new DateOnly(2026, 12, 1), sub.Data.StartDate);
        Assert.Equal(new DateOnly(2026, 12, 31), sub.Data.EndDate); // +30 days
        Assert.Equal(1500m, sub.Data.PriceEgp);
        Assert.Equal("Active", sub.Data.EffectiveStatus);
        Assert.Equal("Unpaid", sub.Data.PaymentStatus);

        // edit plan name - snapshot must not change
        await svc.UpdatePlanAsync(plan.Id, new UpdateSubscriptionPlanRequest("Plan A Edited", null, 45), CancellationToken.None);
        var after = (await svc.GetClientSubscriptionsAsync(client.Id, CancellationToken.None)).Single();
        Assert.Equal("Plan A", after.PlanName);
    }

    [Fact]
    public async Task Overlap_Rejected_ForActiveOrPaused_ButAllowed_ForExpiredOrCancelled()
    {
        using var db = CreateDb();
        var client = AddClient(db);
        var (svc, clock) = CreateService(db, new DateOnly(2026, 12, 21));

        var first = await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(null, "Custom", new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 31), 1000m, null), CancellationToken.None);
        Assert.True(first.Succeeded);

        var overlap = await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(null, "Custom2", new DateOnly(2026, 12, 15), new DateOnly(2027, 1, 15), 1000m, null), CancellationToken.None);
        Assert.False(overlap.Succeeded);
        Assert.Equal("overlap", overlap.ErrorCode);

        // cancel first, then new one allowed
        await svc.UpdateSubscriptionStatusAsync(first.Data!.Id, new UpdateSubscriptionStatusRequest(SubscriptionStatus.Cancelled), CancellationToken.None);
        var afterCancel = await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(null, "Custom2", new DateOnly(2026, 12, 15), new DateOnly(2027, 1, 15), 1000m, null), CancellationToken.None);
        Assert.True(afterCancel.Succeeded);
    }

    [Fact]
    public async Task Expired_IsDerived_WhenEndDateBeforeToday()
    {
        using var db = CreateDb();
        var client = AddClient(db);
        var (svc, _) = CreateService(db, new DateOnly(2026, 12, 21));

        var sub = await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(null, "Old", new DateOnly(2026, 11, 1), new DateOnly(2026, 11, 30), 500m, null), CancellationToken.None);
        Assert.True(sub.Succeeded);
        Assert.Equal("Expired", sub.Data!.EffectiveStatus);
        Assert.Equal(0, sub.Data.DaysRemaining);
    }

    [Fact]
    public async Task PauseAndResume_ExtendsEndDate_ByPausedDays()
    {
        using var db = CreateDb();
        var client = AddClient(db);
        var (svc, clock) = CreateService(db, new DateOnly(2026, 12, 10));

        var sub = (await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(null, "Plan", new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 31), 1000m, null), CancellationToken.None)).Data!;

        clock.Today = new DateOnly(2026, 12, 10);
        var paused = await svc.UpdateSubscriptionStatusAsync(sub.Id, new UpdateSubscriptionStatusRequest(SubscriptionStatus.Paused), CancellationToken.None);
        Assert.Equal("Paused", paused.Data!.EffectiveStatus);
        Assert.Equal(new DateOnly(2026, 12, 10), paused.Data.PausedOn);

        // resume 5 days later
        clock.Today = new DateOnly(2026, 12, 15);
        var resumed = await svc.UpdateSubscriptionStatusAsync(sub.Id, new UpdateSubscriptionStatusRequest(SubscriptionStatus.Active), CancellationToken.None);
        Assert.Equal("Active", resumed.Data!.EffectiveStatus);
        Assert.Null(resumed.Data.PausedOn);
        Assert.Equal(new DateOnly(2027, 1, 5), resumed.Data.EndDate); // 31 + 5 days
    }

    [Fact]
    public async Task Renew_UsesDayAfterEndDate_OrTodayIfExpired_AndRequiresPrice()
    {
        using var db = CreateDb();
        var client = AddClient(db);
        var (svc, clock) = CreateService(db, new DateOnly(2026, 12, 21));

        var sub = (await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(null, "Plan", new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 31), 1000m, null), CancellationToken.None)).Data!;

        var missingPrice = await svc.RenewSubscriptionAsync(sub.Id, new RenewSubscriptionRequest(null, null), CancellationToken.None);
        Assert.False(missingPrice.Succeeded);

        clock.Today = new DateOnly(2026, 12, 20); // before expiry
        var renewed = await svc.RenewSubscriptionAsync(sub.Id, new RenewSubscriptionRequest(1200m, null), CancellationToken.None);
        Assert.True(renewed.Succeeded);
        Assert.Equal(new DateOnly(2027, 1, 1), renewed.Data!.StartDate); // day after 12/31
        Assert.Equal(1200m, renewed.Data.PriceEgp);

        // expired case: renew an expired subscription when there is no overlap
        var client2 = AddClient(db, "Client Two", "client2@test.com");
        var old = (await svc.CreateSubscriptionAsync(client2.Id, new CreateSubscriptionRequest(null, "Old", new DateOnly(2026, 10, 1), new DateOnly(2026, 10, 31), 500m, null), CancellationToken.None)).Data!;
        clock.Today = new DateOnly(2026, 12, 21);
        var renewedOld = await svc.RenewSubscriptionAsync(old.Id, new RenewSubscriptionRequest(700m, null), CancellationToken.None);
        Assert.True(renewedOld.Succeeded);
        Assert.Equal(new DateOnly(2026, 12, 21), renewedOld.Data!.StartDate); // expired => starts today
        Assert.Equal(700m, renewedOld.Data.PriceEgp);
    }

    [Fact]
    public async Task Payment_CannotBeAddedToCancelledSubscription_AndVoidIsIdempotent()
    {
        using var db = CreateDb();
        var client = AddClient(db);
        var (svc, _) = CreateService(db, new DateOnly(2026, 12, 21));

        var sub = (await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(null, "Plan", new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 31), 1000m, null), CancellationToken.None)).Data!;

        var pay = await svc.CreatePaymentAsync(sub.Id, new CreatePaymentRequest(400m, new DateOnly(2026, 12, 21), PaymentMethod.Cash, null, null), CancellationToken.None);
        Assert.True(pay.Succeeded);

        var voided = await svc.VoidPaymentAsync(pay.Data!.Id, new VoidPaymentRequest("mistake"), CancellationToken.None);
        Assert.True(voided.Succeeded);
        Assert.True(voided.Data!.IsVoided);

        var voided2 = await svc.VoidPaymentAsync(pay.Data.Id, new VoidPaymentRequest("mistake again"), CancellationToken.None);
        Assert.True(voided2.Succeeded);
        Assert.True(voided2.Data!.IsVoided); // idempotent

        await svc.UpdateSubscriptionStatusAsync(sub.Id, new UpdateSubscriptionStatusRequest(SubscriptionStatus.Cancelled), CancellationToken.None);
        var blocked = await svc.CreatePaymentAsync(sub.Id, new CreatePaymentRequest(100m, new DateOnly(2026, 12, 21), PaymentMethod.Cash, null, null), CancellationToken.None);
        Assert.False(blocked.Succeeded);
        Assert.Equal("invalid_status", blocked.ErrorCode);
    }

    [Fact]
    public async Task BalanceAndPaymentStatus_AreCalculated()
    {
        using var db = CreateDb();
        var client = AddClient(db);
        var (svc, _) = CreateService(db, new DateOnly(2026, 12, 21));

        var noPrice = (await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(null, "NoPrice", new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 31), null, null), CancellationToken.None)).Data!;
        Assert.Equal("NoPriceSet", noPrice.PaymentStatus);
        Assert.Null(noPrice.BalanceDue);

        await svc.UpdateSubscriptionStatusAsync(noPrice.Id, new UpdateSubscriptionStatusRequest(SubscriptionStatus.Cancelled), CancellationToken.None);

        var sub = (await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(null, "Plan", new DateOnly(2027, 1, 1), new DateOnly(2027, 1, 31), 1000m, null), CancellationToken.None)).Data!;
        Assert.Equal("Unpaid", sub.PaymentStatus);

        await svc.CreatePaymentAsync(sub.Id, new CreatePaymentRequest(400m, new DateOnly(2026, 12, 20), PaymentMethod.Cash, null, null), CancellationToken.None);
        var partial = (await svc.GetClientSubscriptionsAsync(client.Id, CancellationToken.None)).First(x => x.Id == sub.Id);
        Assert.Equal("PartiallyPaid", partial.PaymentStatus);
        Assert.Equal(600m, partial.BalanceDue);

        var p2 = (await svc.CreatePaymentAsync(sub.Id, new CreatePaymentRequest(600m, new DateOnly(2026, 12, 21), PaymentMethod.InstaPay, null, null), CancellationToken.None)).Data!;
        var paid = (await svc.GetClientSubscriptionsAsync(client.Id, CancellationToken.None)).First(x => x.Id == sub.Id);
        Assert.Equal("Paid", paid.PaymentStatus);
        Assert.Equal(0m, paid.BalanceDue);

        // overpay counts as paid
        await svc.CreatePaymentAsync(sub.Id, new CreatePaymentRequest(50m, new DateOnly(2026, 12, 21), PaymentMethod.Cash, null, null), CancellationToken.None);
        var over = (await svc.GetClientSubscriptionsAsync(client.Id, CancellationToken.None)).First(x => x.Id == sub.Id);
        Assert.Equal("Paid", over.PaymentStatus);
        Assert.Equal(0m, over.BalanceDue);
    }

    [Fact]
    public async Task ClientView_ExcludesVoidedPayments_AndCoachNotes()
    {
        using var db = CreateDb();
        var client = AddClient(db);
        var (svc, _) = CreateService(db, new DateOnly(2026, 12, 21));

        var sub = (await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(null, "Plan", new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 31), 1000m, "COACH SECRET NOTE"), CancellationToken.None)).Data!;
        var pay = (await svc.CreatePaymentAsync(sub.Id, new CreatePaymentRequest(200m, new DateOnly(2026, 12, 20), PaymentMethod.Cash, "ref", "PAY NOTE"), CancellationToken.None)).Data!;
        var pay2 = (await svc.CreatePaymentAsync(sub.Id, new CreatePaymentRequest(300m, new DateOnly(2026, 12, 21), PaymentMethod.Cash, null, null), CancellationToken.None)).Data!;
        await svc.VoidPaymentAsync(pay2.Id, new VoidPaymentRequest("bad"), CancellationToken.None);

        var view = await svc.GetMySubscriptionAsync(client.Id, CancellationToken.None);
        Assert.NotNull(view.Current);
        Assert.Single(view.Current!.Payments); // voided excluded
        Assert.Equal(200m, view.Current.PaidTotal); // voided not counted
        Assert.DoesNotContain("COACH SECRET NOTE", System.Text.Json.JsonSerializer.Serialize(view));
        Assert.DoesNotContain("PAY NOTE", System.Text.Json.JsonSerializer.Serialize(view)); // payment notes are coach-only in our DTO? ClientPaymentDto has no Notes
    }

    [Fact]
    public async Task ClientDto_JsonContract_HasExpectedPropertyNames()
    {
        var dto = new ClientSubscriptionDto(Guid.NewGuid(), Guid.NewGuid(), "Plan", new DateOnly(2026,1,1), new DateOnly(2026,1,31), 100m, "Active", "Active", 10, 50m, 50m, "PartiallyPaid", new List<ClientPaymentDto>());
        var json = System.Text.Json.JsonSerializer.Serialize(dto, new System.Text.Json.JsonSerializerOptions { PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase });
        Assert.Contains("\"planName\"", json);
        Assert.Contains("\"priceEgp\"", json);
        Assert.Contains("\"paidTotal\"", json);
        Assert.Contains("\"balanceDue\"", json);
        Assert.Contains("\"effectiveStatus\"", json);
        Assert.Contains("\"paymentStatus\"", json);
        Assert.DoesNotContain("\"notes\"", json);
    }
}
