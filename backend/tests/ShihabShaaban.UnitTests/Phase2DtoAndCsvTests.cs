using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Application.DTOs.Subscriptions;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Data;
using ShihabShaaban.Infrastructure.Services;

namespace ShihabShaaban.UnitTests;

public class Phase2DtoAndCsvTests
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

    private static User AddClient(AppDbContext db, string name = "A,B Client", string email = "a@test.com")
    {
        var now = DateTime.UtcNow;
        var user = new User { Id = Guid.NewGuid(), FullName = name, Email = email, NormalizedEmail = email.ToUpperInvariant(), PasswordHash = "x", Role = UserRole.Client, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now };
        db.Users.Add(user);
        db.SaveChanges();
        return user;
    }

    [Fact]
    public async Task ExportPaymentsCsv_UsesBom_EscapesFields_AndNeutralizesFormulaInjection()
    {
        using var db = CreateDb();
        var client = AddClient(db, "A,B \"Q\"", "a@test.com");
        var (svc, clock) = CreateService(db, new DateOnly(2026, 12, 21));

        var sub = (await svc.CreateSubscriptionAsync(client.Id, new CreateSubscriptionRequest(null, "=Plan", new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 31), 500m, null), CancellationToken.None)).Data!;
        var p1 = await svc.CreatePaymentAsync(sub.Id, new CreatePaymentRequest(100m, new DateOnly(2026, 12, 21), PaymentMethod.Cash, "+ref", "=note"), CancellationToken.None);
        Assert.True(p1.Succeeded);
        var p2 = await svc.CreatePaymentAsync(sub.Id, new CreatePaymentRequest(50m, new DateOnly(2026, 12, 20), PaymentMethod.BankTransfer, "@ref2", "-note"), CancellationToken.None);
        Assert.True(p2.Succeeded);

        var csv = await svc.ExportPaymentsCsvAsync(new PaymentListQuery(), CancellationToken.None);

        Assert.True(csv.Length > 0 && csv[0] == '\uFEFF'); // BOM
        Assert.Contains("PaidOn,ClientName,ClientEmail,PlanName,AmountEgp,Method,Reference,Notes,IsVoided,VoidReason,CreatedAtUtc", csv);
        Assert.Contains("'=Plan", csv);
        Assert.Contains("'+ref", csv);
        Assert.Contains("'=note", csv);
        Assert.Contains("'@ref2", csv);
        Assert.Contains("'-note", csv);
        // quoted because of comma/quotes
        Assert.Contains("\"A,B \"\"Q\"\"\"", csv);
        Assert.Contains("100", csv);
        Assert.Contains("BankTransfer", csv);
    }

    [Fact]
    public void JsonContracts_AllPhase2Dtos_UseExpectedCamelCaseNames()
    {
        var opts = new JsonSerializerOptions(JsonSerializerDefaults.Web);

        static void Has(string json, params string[] names)
        {
            foreach (var n in names) Assert.Contains("\"" + n + "\"", json);
        }

        var plan = new SubscriptionPlanDto(Guid.NewGuid(), "P", "d", 30, true, DateTime.UtcNow, DateTime.UtcNow);
        Has(JsonSerializer.Serialize(plan, opts), "id","name","description","defaultDurationDays","isActive","createdAtUtc","updatedAtUtc");

        var createPlan = new CreateSubscriptionPlanRequest("P", "d", 30);
        Has(JsonSerializer.Serialize(createPlan, opts), "name","description","defaultDurationDays");

        var updatePlan = new UpdateSubscriptionPlanRequest("P", "d", 30);
        Has(JsonSerializer.Serialize(updatePlan, opts), "name","description","defaultDurationDays");

        var setActive = new SetSubscriptionPlanActiveRequest(true);
        Has(JsonSerializer.Serialize(setActive, opts), "isActive");

        var payment = new PaymentDto(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), 10m, new DateOnly(2026,12,21), PaymentMethod.Cash, "r", "n", false, null, null, DateTime.UtcNow);
        Has(JsonSerializer.Serialize(payment, opts), "id","subscriptionId","clientUserId","amountEgp","paidOn","method","reference","notes","isVoided","voidReason","voidedAtUtc","createdAtUtc");

        var clientPayment = new ClientPaymentDto(Guid.NewGuid(), Guid.NewGuid(), 10m, new DateOnly(2026,12,21), PaymentMethod.Cash, "r", DateTime.UtcNow);
        var clientPaymentJson = JsonSerializer.Serialize(clientPayment, opts);
        Has(clientPaymentJson, "id","subscriptionId","amountEgp","paidOn","method","reference","createdAtUtc");
        Assert.DoesNotContain("\"notes\"", clientPaymentJson);
        Assert.DoesNotContain("\"isVoided\"", clientPaymentJson);

        var sub = new SubscriptionDto(Guid.NewGuid(), Guid.NewGuid(), "C", "c@test.com", Guid.NewGuid(), "Plan", new DateOnly(2026,1,1), new DateOnly(2026,1,31), 100m, SubscriptionStatus.Active, "Active", 10, null, "note", 50m, 50m, "PartiallyPaid", DateTime.UtcNow, DateTime.UtcNow, new List<PaymentDto>());
        Has(JsonSerializer.Serialize(sub, opts), "id","clientUserId","clientFullName","clientEmail","planId","planName","startDate","endDate","priceEgp","status","effectiveStatus","daysRemaining","pausedOn","notes","paidTotal","balanceDue","paymentStatus","createdAtUtc","updatedAtUtc","payments");

        var clientSub = new ClientSubscriptionDto(Guid.NewGuid(), Guid.NewGuid(), "Plan", new DateOnly(2026,1,1), new DateOnly(2026,1,31), 100m, "Active", "Active", 10, 50m, 50m, "PartiallyPaid", new List<ClientPaymentDto>());
        var clientSubJson = JsonSerializer.Serialize(clientSub, opts);
        Has(clientSubJson, "id","planId","planName","startDate","endDate","priceEgp","status","effectiveStatus","daysRemaining","paidTotal","balanceDue","paymentStatus","payments");
        Assert.DoesNotContain("\"notes\"", clientSubJson);
        Assert.DoesNotContain("\"clientEmail\"", clientSubJson);

        var view = new ClientSubscriptionViewDto(null, new List<ClientSubscriptionDto>());
        Has(JsonSerializer.Serialize(view, opts), "current","history");

        var createSub = new CreateSubscriptionRequest(Guid.NewGuid(), "P", new DateOnly(2026,1,1), new DateOnly(2026,1,31), 100m, "n");
        Has(JsonSerializer.Serialize(createSub, opts), "planId","planName","startDate","endDate","priceEgp","notes");

        var updateSub = new UpdateSubscriptionRequest(Guid.NewGuid(), "P", new DateOnly(2026,1,1), new DateOnly(2026,1,31), 100m, "n", SubscriptionStatus.Active);
        Has(JsonSerializer.Serialize(updateSub, opts), "planId","planName","startDate","endDate","priceEgp","notes","status");

        var updateStatus = new UpdateSubscriptionStatusRequest(SubscriptionStatus.Paused);
        Has(JsonSerializer.Serialize(updateStatus, opts), "status");

        var renew = new RenewSubscriptionRequest(200m, "n");
        Has(JsonSerializer.Serialize(renew, opts), "priceEgp","notes");

        var createPayment = new CreatePaymentRequest(10m, new DateOnly(2026,12,21), PaymentMethod.Cash, "ref", "n");
        Has(JsonSerializer.Serialize(createPayment, opts), "amountEgp","paidOn","method","reference","notes");

        var voidReq = new VoidPaymentRequest("reason");
        Has(JsonSerializer.Serialize(voidReq, opts), "reason");

        var summary = new SubscriptionSummaryDto(1,2,3,4,5m,6m);
        Has(JsonSerializer.Serialize(summary, opts), "activeCount","expiringWithin7DaysCount","expiredCount","unpaidOrPartialCount","revenueThisMonthEgp","revenueTotalEgp");

        var item = new PaymentListItemDto(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), "C","c@test.com","Plan",10m,new DateOnly(2026,12,21), PaymentMethod.Cash,"r","n",false,null,null,DateTime.UtcNow);
        Has(JsonSerializer.Serialize(item, opts), "id","subscriptionId","clientUserId","clientFullName","clientEmail","planName","amountEgp","paidOn","method","reference","notes","isVoided","voidReason","voidedAtUtc","createdAtUtc");

        var pagedSubs = new PagedSubscriptionsResult(new List<SubscriptionDto>(),1,20,0,1);
        Has(JsonSerializer.Serialize(pagedSubs, opts), "items","page","pageSize","totalCount","totalPages");

        var pagedPay = new PagedPaymentsResult(new List<PaymentListItemDto>(),1,20,0,1,0m);
        Has(JsonSerializer.Serialize(pagedPay, opts), "items","page","pageSize","totalCount","totalPages","totalAmountEgp");
    }
}
