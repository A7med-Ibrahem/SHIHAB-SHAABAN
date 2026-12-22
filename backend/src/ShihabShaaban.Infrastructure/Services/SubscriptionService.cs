using System.Globalization;
using System.Text;
using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Application.DTOs.Subscriptions;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Data;

namespace ShihabShaaban.Infrastructure.Services;

public class SubscriptionService(AppDbContext db, IEgyptClock clock) : ISubscriptionService
{
    public async Task<IReadOnlyList<SubscriptionPlanDto>> GetPlansAsync(bool includeInactive, CancellationToken ct)
    {
        var q = db.SubscriptionPlans.AsNoTracking();
        if (!includeInactive) q = q.Where(x => x.IsActive);
        return await q.OrderByDescending(x => x.IsActive).ThenBy(x => x.Name)
            .Select(x => MapPlan(x))
            .ToListAsync(ct);
    }

    public async Task<SubscriptionOperationResult<SubscriptionPlanDto>> CreatePlanAsync(CreateSubscriptionPlanRequest request, CancellationToken ct)
    {
        var errors = ValidatePlan(request.Name, request.Description, request.DefaultDurationDays);
        if (errors is not null) return Fail<SubscriptionPlanDto>("validation_error", "Invalid plan.", errors);

        var now = clock.UtcNow;
        var plan = new SubscriptionPlan
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            Description = NormalizeOptional(request.Description),
            DefaultDurationDays = request.DefaultDurationDays,
            IsActive = true,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };
        db.SubscriptionPlans.Add(plan);
        await db.SaveChangesAsync(ct);
        return Ok(MapPlan(plan));
    }

    public async Task<SubscriptionOperationResult<SubscriptionPlanDto>> UpdatePlanAsync(Guid id, UpdateSubscriptionPlanRequest request, CancellationToken ct)
    {
        var plan = await db.SubscriptionPlans.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (plan is null) return Fail<SubscriptionPlanDto>("not_found", "Plan not found.");

        var errors = ValidatePlan(request.Name, request.Description, request.DefaultDurationDays);
        if (errors is not null) return Fail<SubscriptionPlanDto>("validation_error", "Invalid plan.", errors);

        plan.Name = request.Name.Trim();
        plan.Description = NormalizeOptional(request.Description);
        plan.DefaultDurationDays = request.DefaultDurationDays;
        plan.UpdatedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
        return Ok(MapPlan(plan));
    }

    public async Task<SubscriptionOperationResult<SubscriptionPlanDto>> SetPlanActiveAsync(Guid id, bool isActive, CancellationToken ct)
    {
        var plan = await db.SubscriptionPlans.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (plan is null) return Fail<SubscriptionPlanDto>("not_found", "Plan not found.");
        plan.IsActive = isActive;
        plan.UpdatedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
        return Ok(MapPlan(plan));
    }

    public async Task<IReadOnlyList<SubscriptionDto>> GetClientSubscriptionsAsync(Guid clientUserId, CancellationToken ct)
    {
        var client = await GetClientAsync(clientUserId, ct);
        if (client is null) return [];

        var subs = await db.Subscriptions.AsNoTracking()
            .Include(x => x.ClientUser)
            .Include(x => x.Payments)
            .Where(x => x.ClientUserId == clientUserId)
            .OrderByDescending(x => x.StartDate).ThenByDescending(x => x.CreatedAtUtc)
            .ToListAsync(ct);
        var today = clock.Today;
        return subs.Select(x => MapSubscription(x, today)).ToList();
    }

    public async Task<PagedSubscriptionsResult> GetSubscriptionsAsync(SubscriptionListQuery query, CancellationToken ct)
    {
        var page = query.Page < 1 ? 1 : query.Page;
        var pageSize = query.PageSize < 1 ? 20 : Math.Min(query.PageSize, 100);
        var today = clock.Today;

        var subs = await db.Subscriptions.AsNoTracking()
            .Include(x => x.ClientUser)
            .Include(x => x.Payments)
            .ToListAsync(ct);

        IEnumerable<SubscriptionDto> mapped = subs.Select(x => MapSubscription(x, today));

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLowerInvariant();
            mapped = mapped.Where(x => x.ClientFullName.ToLowerInvariant().Contains(term) || x.ClientEmail.ToLowerInvariant().Contains(term));
        }

        if (!string.IsNullOrWhiteSpace(query.EffectiveStatus))
        {
            mapped = mapped.Where(x => string.Equals(x.EffectiveStatus, query.EffectiveStatus, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(query.PaymentStatus))
        {
            mapped = mapped.Where(x => string.Equals(x.PaymentStatus, query.PaymentStatus, StringComparison.OrdinalIgnoreCase));
        }

        if (query.ExpiringWithinDays.HasValue)
        {
            var days = query.ExpiringWithinDays.Value;
            mapped = mapped.Where(x => x.EffectiveStatus == "Active" && x.DaysRemaining >= 0 && x.DaysRemaining <= days);
        }

        if (query.PlanId.HasValue)
        {
            mapped = mapped.Where(x => x.PlanId == query.PlanId.Value);
        }

        mapped = query.Sort?.Trim().ToLowerInvariant() switch
        {
            "enddatedesc" => mapped.OrderByDescending(x => x.EndDate).ThenBy(x => x.ClientFullName),
            "createddesc" => mapped.OrderByDescending(x => x.CreatedAtUtc),
            "createdasc" => mapped.OrderBy(x => x.CreatedAtUtc),
            "clientname" => mapped.OrderBy(x => x.ClientFullName).ThenBy(x => x.EndDate),
            _ => mapped.OrderBy(x => x.EndDate).ThenBy(x => x.ClientFullName),
        };

        var list = mapped.ToList();
        var totalCount = list.Count;
        var totalPages = Math.Max(1, (int)Math.Ceiling(totalCount / (double)pageSize));
        if (page > totalPages) page = totalPages;
        var items = list.Skip((page - 1) * pageSize).Take(pageSize).ToList();
        return new PagedSubscriptionsResult(items, page, pageSize, totalCount, totalPages);
    }

    public async Task<SubscriptionSummaryDto> GetSummaryAsync(CancellationToken ct)
    {
        var today = clock.Today;
        var subs = await db.Subscriptions.AsNoTracking().Include(x => x.Payments).ToListAsync(ct);
        var mapped = subs.Select(x => MapSubscriptionLite(x, today)).ToList();

        var active = mapped.Count(x => x.EffectiveStatus == "Active");
        var expiring7 = mapped.Count(x => x.EffectiveStatus == "Active" && x.DaysRemaining <= 7);
        var expired = mapped.Count(x => x.EffectiveStatus == "Expired");
        var unpaidOrPartial = mapped.Count(x => x.EffectiveStatus is "Active" or "Paused" or "Expired" && x.PaymentStatus is "Unpaid" or "PartiallyPaid");

        var monthStart = new DateOnly(today.Year, today.Month, 1);
        var monthEnd = monthStart.AddMonths(1);
        var payments = subs.SelectMany(x => x.Payments).Where(p => !p.IsVoided).ToList();
        var revenueThisMonth = payments.Where(p => p.PaidOn >= monthStart && p.PaidOn < monthEnd).Sum(p => p.AmountEgp);
        var revenueTotal = payments.Sum(p => p.AmountEgp);

        return new SubscriptionSummaryDto(active, expiring7, expired, unpaidOrPartial, revenueThisMonth, revenueTotal);
    }

    public async Task<SubscriptionOperationResult<SubscriptionDto>> CreateSubscriptionAsync(Guid clientUserId, CreateSubscriptionRequest request, CancellationToken ct)
    {
        var client = await GetClientAsync(clientUserId, ct);
        if (client is null) return Fail<SubscriptionDto>("not_found", "Client not found.");

        var today = clock.Today;
        var planResolution = await ResolvePlanAsync(request.PlanId, request.PlanName, ct);
        if (!planResolution.Succeeded) return Fail<SubscriptionDto>(planResolution.ErrorCode!, planResolution.ErrorMessage!, planResolution.FieldErrors);

        var startDate = request.StartDate ?? today;
        var endDate = request.EndDate ?? (planResolution.Plan?.DefaultDurationDays is int days ? startDate.AddDays(days) : startDate.AddDays(30));

        var errors = ValidateSubscriptionDatesAndPrice(startDate, endDate, request.PriceEgp, request.Notes);
        if (errors is not null) return Fail<SubscriptionDto>("validation_error", "Invalid subscription.", errors);

        var overlap = await HasOverlapAsync(clientUserId, startDate, endDate, null, ct);
        if (overlap)
            return Fail<SubscriptionDto>("overlap", "This client already has an active or paused subscription that overlaps these dates.");

        var now = clock.UtcNow;
        var sub = new Subscription
        {
            Id = Guid.NewGuid(),
            ClientUserId = clientUserId,
            PlanId = planResolution.Plan?.Id,
            PlanName = planResolution.PlanName!,
            StartDate = startDate,
            EndDate = endDate,
            PriceEgp = request.PriceEgp,
            Status = SubscriptionStatus.Active,
            PausedOn = null,
            Notes = NormalizeOptional(request.Notes),
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };
        db.Subscriptions.Add(sub);
        await db.SaveChangesAsync(ct);

        return Ok(await GetSubscriptionDtoAsync(sub.Id, ct));
    }

    public async Task<SubscriptionOperationResult<SubscriptionDto>> UpdateSubscriptionAsync(Guid subscriptionId, UpdateSubscriptionRequest request, CancellationToken ct)
    {
        var sub = await db.Subscriptions.Include(x => x.Payments).FirstOrDefaultAsync(x => x.Id == subscriptionId, ct);
        if (sub is null) return Fail<SubscriptionDto>("not_found", "Subscription not found.");

        var planResolution = await ResolvePlanAsync(request.PlanId, request.PlanName, ct);
        if (!planResolution.Succeeded) return Fail<SubscriptionDto>(planResolution.ErrorCode!, planResolution.ErrorMessage!, planResolution.FieldErrors);

        var errors = ValidateSubscriptionDatesAndPrice(request.StartDate, request.EndDate, request.PriceEgp, request.Notes);
        if (errors is not null) return Fail<SubscriptionDto>("validation_error", "Invalid subscription.", errors);

        if (sub.Status == SubscriptionStatus.Cancelled && request.Status != SubscriptionStatus.Cancelled)
        {
            return Fail<SubscriptionDto>("invalid_status", "A cancelled subscription cannot be reactivated. Create a new subscription instead.");
        }

        var overlap = await HasOverlapAsync(sub.ClientUserId, request.StartDate, request.EndDate, sub.Id, ct, request.Status);
        if (overlap)
            return Fail<SubscriptionDto>("overlap", "These dates overlap with another active or paused subscription for this client.");

        var now = clock.UtcNow;
        sub.PlanId = planResolution.Plan?.Id;
        sub.PlanName = planResolution.PlanName!;
        sub.StartDate = request.StartDate;
        sub.EndDate = request.EndDate;
        sub.PriceEgp = request.PriceEgp;
        sub.Notes = NormalizeOptional(request.Notes);

        if (request.Status == SubscriptionStatus.Paused && sub.Status != SubscriptionStatus.Paused)
        {
            sub.Status = SubscriptionStatus.Paused;
            sub.PausedOn = clock.Today;
        }
        else if (request.Status == SubscriptionStatus.Active && sub.Status == SubscriptionStatus.Paused)
        {
            var pausedDays = sub.PausedOn.HasValue ? Math.Max(0, clock.Today.DayNumber - sub.PausedOn.Value.DayNumber) : 0;
            sub.EndDate = sub.EndDate.AddDays(pausedDays);
            sub.Status = SubscriptionStatus.Active;
            sub.PausedOn = null;
        }
        else if (request.Status == SubscriptionStatus.Cancelled)
        {
            sub.Status = SubscriptionStatus.Cancelled;
            sub.PausedOn = null;
        }
        else
        {
            sub.Status = request.Status;
            if (sub.Status != SubscriptionStatus.Paused) sub.PausedOn = null;
        }

        sub.UpdatedAtUtc = now;
        await db.SaveChangesAsync(ct);
        return Ok(await GetSubscriptionDtoAsync(sub.Id, ct));
    }

    public async Task<SubscriptionOperationResult<SubscriptionDto>> UpdateSubscriptionStatusAsync(Guid subscriptionId, UpdateSubscriptionStatusRequest request, CancellationToken ct)
    {
        var sub = await db.Subscriptions.FirstOrDefaultAsync(x => x.Id == subscriptionId, ct);
        if (sub is null) return Fail<SubscriptionDto>("not_found", "Subscription not found.");

        var today = clock.Today;
        var now = clock.UtcNow;

        if (sub.Status == SubscriptionStatus.Cancelled)
            return Fail<SubscriptionDto>("invalid_status", "A cancelled subscription cannot be changed. Create a new subscription instead.");

        switch (request.Status)
        {
            case SubscriptionStatus.Paused:
                if (sub.Status == SubscriptionStatus.Paused)
                    return Ok(await GetSubscriptionDtoAsync(sub.Id, ct));
                sub.Status = SubscriptionStatus.Paused;
                sub.PausedOn = today;
                break;
            case SubscriptionStatus.Active:
                if (sub.Status == SubscriptionStatus.Active)
                    return Ok(await GetSubscriptionDtoAsync(sub.Id, ct));
                if (sub.Status == SubscriptionStatus.Paused)
                {
                    var pausedDays = sub.PausedOn.HasValue ? Math.Max(0, today.DayNumber - sub.PausedOn.Value.DayNumber) : 0;
                    sub.EndDate = sub.EndDate.AddDays(pausedDays);
                    sub.PausedOn = null;
                    sub.Status = SubscriptionStatus.Active;
                    var overlap = await HasOverlapAsync(sub.ClientUserId, sub.StartDate, sub.EndDate, sub.Id, ct, SubscriptionStatus.Active);
                    if (overlap)
                        return Fail<SubscriptionDto>("overlap", "Resuming would overlap with another active or paused subscription for this client.");
                }
                else
                {
                    sub.Status = SubscriptionStatus.Active;
                    sub.PausedOn = null;
                }
                break;
            case SubscriptionStatus.Cancelled:
                sub.Status = SubscriptionStatus.Cancelled;
                sub.PausedOn = null;
                break;
            default:
                return Fail<SubscriptionDto>("validation_error", "Invalid status.");
        }

        sub.UpdatedAtUtc = now;
        await db.SaveChangesAsync(ct);
        return Ok(await GetSubscriptionDtoAsync(sub.Id, ct));
    }

    public async Task<SubscriptionOperationResult<SubscriptionDto>> RenewSubscriptionAsync(Guid subscriptionId, RenewSubscriptionRequest request, CancellationToken ct)
    {
        var sub = await db.Subscriptions.AsNoTracking().FirstOrDefaultAsync(x => x.Id == subscriptionId, ct);
        if (sub is null) return Fail<SubscriptionDto>("not_found", "Subscription not found.");

        if (request.PriceEgp is null)
            return Fail<SubscriptionDto>("validation_error", "Agreed price is required for renewal.", new Dictionary<string, string> { ["priceEgp"] = "Agreed price is required." });
        if (request.PriceEgp < 0)
            return Fail<SubscriptionDto>("validation_error", "Agreed price is invalid.", new Dictionary<string, string> { ["priceEgp"] = "Agreed price must be 0 or more." });

        var today = clock.Today;
        var startDate = sub.EndDate < today ? today : sub.EndDate.AddDays(1);
        var duration = (sub.EndDate.DayNumber - sub.StartDate.DayNumber);
        if (duration < 1) duration = 30;
        var endDate = startDate.AddDays(duration);

        var overlap = await HasOverlapAsync(sub.ClientUserId, startDate, endDate, null, ct);
        if (overlap)
            return Fail<SubscriptionDto>("overlap", "This client already has an active or paused subscription that overlaps the renewal period.");

        var now = clock.UtcNow;
        var renewal = new Subscription
        {
            Id = Guid.NewGuid(),
            ClientUserId = sub.ClientUserId,
            PlanId = sub.PlanId,
            PlanName = sub.PlanName,
            StartDate = startDate,
            EndDate = endDate,
            PriceEgp = request.PriceEgp,
            Status = SubscriptionStatus.Active,
            Notes = NormalizeOptional(request.Notes),
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };
        db.Subscriptions.Add(renewal);
        await db.SaveChangesAsync(ct);
        return Ok(await GetSubscriptionDtoAsync(renewal.Id, ct));
    }

    public async Task<SubscriptionOperationResult<PaymentDto>> CreatePaymentAsync(Guid subscriptionId, CreatePaymentRequest request, CancellationToken ct)
    {
        var sub = await db.Subscriptions.FirstOrDefaultAsync(x => x.Id == subscriptionId, ct);
        if (sub is null) return Fail<PaymentDto>("not_found", "Subscription not found.");
        if (sub.Status == SubscriptionStatus.Cancelled)
            return Fail<PaymentDto>("invalid_status", "Payments cannot be added to a cancelled subscription.");

        var errors = ValidatePayment(request.AmountEgp, request.PaidOn, request.Reference, request.Notes);
        if (errors is not null) return Fail<PaymentDto>("validation_error", "Invalid payment.", errors);

        var now = clock.UtcNow;
        var payment = new Payment
        {
            Id = Guid.NewGuid(),
            SubscriptionId = sub.Id,
            ClientUserId = sub.ClientUserId,
            AmountEgp = request.AmountEgp,
            PaidOn = request.PaidOn,
            Method = request.Method,
            Reference = NormalizeOptional(request.Reference),
            Notes = NormalizeOptional(request.Notes),
            IsVoided = false,
            CreatedAtUtc = now,
        };
        db.Payments.Add(payment);
        sub.UpdatedAtUtc = now;
        await db.SaveChangesAsync(ct);
        return Ok(MapPayment(payment));
    }

    public async Task<SubscriptionOperationResult<PaymentDto>> VoidPaymentAsync(Guid paymentId, VoidPaymentRequest request, CancellationToken ct)
    {
        var payment = await db.Payments.FirstOrDefaultAsync(x => x.Id == paymentId, ct);
        if (payment is null) return Fail<PaymentDto>("not_found", "Payment not found.");

        var reason = NormalizeOptional(request.Reason);
        if (string.IsNullOrWhiteSpace(reason) || reason.Length < 2)
            return Fail<PaymentDto>("validation_error", "Void reason is required.", new Dictionary<string, string> { ["reason"] = "Void reason is required." });

        if (payment.IsVoided)
            return Ok(MapPayment(payment)); // idempotent

        payment.IsVoided = true;
        payment.VoidReason = reason;
        payment.VoidedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
        return Ok(MapPayment(payment));
    }

    public async Task<PagedPaymentsResult> GetPaymentsAsync(PaymentListQuery query, CancellationToken ct)
    {
        var page = query.Page < 1 ? 1 : query.Page;
        var pageSize = query.PageSize < 1 ? 20 : Math.Min(query.PageSize, 100);

        var q = db.Payments.AsNoTracking()
            .Include(x => x.ClientUser)
            .Include(x => x.Subscription)
            .AsQueryable();

        if (query.Voided.HasValue)
            q = q.Where(x => x.IsVoided == query.Voided.Value);

        if (!string.IsNullOrWhiteSpace(query.Method) && Enum.TryParse<PaymentMethod>(query.Method, true, out var method))
            q = q.Where(x => x.Method == method);

        if (!string.IsNullOrWhiteSpace(query.Month) && TryParseMonth(query.Month!, out var monthStart, out var monthEnd))
            q = q.Where(x => x.PaidOn >= monthStart && x.PaidOn < monthEnd);

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLower();
            q = q.Where(x => x.ClientUser.FullName.ToLower().Contains(term) || x.ClientUser.Email.ToLower().Contains(term));
        }

        var totalCount = await q.CountAsync(ct);
        var totalAmount = await q.SumAsync(x => (decimal?)x.AmountEgp, ct) ?? 0m;
        var totalPages = Math.Max(1, (int)Math.Ceiling(totalCount / (double)pageSize));
        if (page > totalPages) page = totalPages;

        var items = await q.OrderByDescending(x => x.PaidOn).ThenByDescending(x => x.CreatedAtUtc)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(x => new PaymentListItemDto(
                x.Id, x.SubscriptionId, x.ClientUserId,
                x.ClientUser.FullName, x.ClientUser.Email,
                x.Subscription.PlanName,
                x.AmountEgp, x.PaidOn, x.Method, x.Reference, x.Notes,
                x.IsVoided, x.VoidReason, x.VoidedAtUtc, x.CreatedAtUtc))
            .ToListAsync(ct);

        return new PagedPaymentsResult(items, page, pageSize, totalCount, totalPages, totalAmount);
    }

    public async Task<string> ExportPaymentsCsvAsync(PaymentListQuery query, CancellationToken ct)
    {
        // export all filtered rows (no paging) - cap at a reasonable limit
        var q = db.Payments.AsNoTracking()
            .Include(x => x.ClientUser)
            .Include(x => x.Subscription)
            .AsQueryable();

        if (query.Voided.HasValue)
            q = q.Where(x => x.IsVoided == query.Voided.Value);
        if (!string.IsNullOrWhiteSpace(query.Method) && Enum.TryParse<PaymentMethod>(query.Method, true, out var method))
            q = q.Where(x => x.Method == method);
        if (!string.IsNullOrWhiteSpace(query.Month) && TryParseMonth(query.Month!, out var monthStart, out var monthEnd))
            q = q.Where(x => x.PaidOn >= monthStart && x.PaidOn < monthEnd);
        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLower();
            q = q.Where(x => x.ClientUser.FullName.ToLower().Contains(term) || x.ClientUser.Email.ToLower().Contains(term));
        }

        var rows = await q.OrderByDescending(x => x.PaidOn).ThenByDescending(x => x.CreatedAtUtc).Take(5000).ToListAsync(ct);

        var sb = new StringBuilder();
        sb.Append('\uFEFF'); // UTF-8 BOM for Excel Arabic
        sb.AppendLine("PaidOn,ClientName,ClientEmail,PlanName,AmountEgp,Method,Reference,Notes,IsVoided,VoidReason,CreatedAtUtc");
        foreach (var p in rows)
        {
            sb.AppendLine(string.Join(",",
                Csv(p.PaidOn.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)),
                Csv(p.ClientUser.FullName),
                Csv(p.ClientUser.Email),
                Csv(p.Subscription.PlanName),
                Csv(p.AmountEgp.ToString("0.##", CultureInfo.InvariantCulture)),
                Csv(p.Method.ToString()),
                Csv(p.Reference),
                Csv(p.Notes),
                Csv(p.IsVoided ? "true" : "false"),
                Csv(p.VoidReason),
                Csv(p.CreatedAtUtc.ToString("O", CultureInfo.InvariantCulture))));
        }
        return sb.ToString();
    }

    public async Task<ClientSubscriptionViewDto> GetMySubscriptionAsync(Guid clientUserId, CancellationToken ct)
    {
        var today = clock.Today;
        var subs = await db.Subscriptions.AsNoTracking()
            .Include(x => x.Payments)
            .Where(x => x.ClientUserId == clientUserId)
            .OrderByDescending(x => x.StartDate).ThenByDescending(x => x.CreatedAtUtc)
            .ToListAsync(ct);

        var mapped = subs.Select(x => MapClientSubscription(x, today)).ToList();
        var current = mapped.FirstOrDefault(x => x.EffectiveStatus is "Active" or "Paused")
            ?? mapped.FirstOrDefault();
        return new ClientSubscriptionViewDto(current, mapped);
    }

    // ===== helpers =====

    private async Task<User?> GetClientAsync(Guid clientUserId, CancellationToken ct) =>
        await db.Users.AsNoTracking().FirstOrDefaultAsync(x => x.Id == clientUserId && x.Role == UserRole.Client, ct);

    private async Task<(bool Succeeded, SubscriptionPlan? Plan, string? PlanName, string? ErrorCode, string? ErrorMessage, IReadOnlyDictionary<string, string>? FieldErrors)>
        ResolvePlanAsync(Guid? planId, string? planName, CancellationToken ct)
    {
        SubscriptionPlan? plan = null;
        if (planId.HasValue)
        {
            plan = await db.SubscriptionPlans.FirstOrDefaultAsync(x => x.Id == planId.Value, ct);
            if (plan is null)
                return (false, null, null, "validation_error", "Selected plan was not found.", new Dictionary<string, string> { ["planId"] = "Selected plan was not found." });
        }

        var resolvedName = NormalizeOptional(planName) ?? plan?.Name;
        if (string.IsNullOrWhiteSpace(resolvedName))
            return (false, null, null, "validation_error", "Plan name is required.", new Dictionary<string, string> { ["planName"] = "Plan name is required." });
        if (resolvedName.Length > 200)
            return (false, null, null, "validation_error", "Plan name is too long.", new Dictionary<string, string> { ["planName"] = "Plan name is too long." });

        return (true, plan, resolvedName, null, null, null);
    }

    private async Task<bool> HasOverlapAsync(Guid clientUserId, DateOnly start, DateOnly end, Guid? excludeSubscriptionId, CancellationToken ct, SubscriptionStatus? incomingStatus = null)
    {
        // Only Active/Paused block. If incoming is Cancelled/Expired context, no block.
        if (incomingStatus is SubscriptionStatus.Cancelled) return false;

        var candidates = await db.Subscriptions.AsNoTracking()
            .Where(x => x.ClientUserId == clientUserId && x.Id != excludeSubscriptionId && (x.Status == SubscriptionStatus.Active || x.Status == SubscriptionStatus.Paused))
            .Select(x => new { x.StartDate, x.EndDate })
            .ToListAsync(ct);

        return candidates.Any(x => x.StartDate <= end && start <= x.EndDate);
    }

    private Dictionary<string, string>? ValidatePlan(string? name, string? description, int? defaultDurationDays)
    {
        var errors = new Dictionary<string, string>(StringComparer.Ordinal);
        if (string.IsNullOrWhiteSpace(name) || name.Trim().Length < 2) errors["name"] = "Plan name is required.";
        else if (name.Trim().Length > 200) errors["name"] = "Plan name is too long.";
        if (description is { Length: > 1000 }) errors["description"] = "Description is too long.";
        if (defaultDurationDays is < 1 or > 1100) errors["defaultDurationDays"] = "Default duration must be between 1 and 1100 days.";
        return errors.Count == 0 ? null : errors;
    }

    private Dictionary<string, string>? ValidateSubscriptionDatesAndPrice(DateOnly startDate, DateOnly endDate, decimal? priceEgp, string? notes)
    {
        var errors = new Dictionary<string, string>(StringComparer.Ordinal);
        if (endDate < startDate) errors["endDate"] = "End date must be on or after the start date.";
        if (priceEgp is < 0) errors["priceEgp"] = "Price must be 0 or more.";
        if (notes is { Length: > 2000 }) errors["notes"] = "Notes are too long.";
        return errors.Count == 0 ? null : errors;
    }

    private Dictionary<string, string>? ValidatePayment(decimal amountEgp, DateOnly paidOn, string? reference, string? notes)
    {
        var errors = new Dictionary<string, string>(StringComparer.Ordinal);
        if (amountEgp <= 0) errors["amountEgp"] = "Amount must be greater than 0.";
        if (paidOn > clock.Today) errors["paidOn"] = "Payment date cannot be in the future.";
        if (reference is { Length: > 100 }) errors["reference"] = "Reference is too long.";
        if (notes is { Length: > 1000 }) errors["notes"] = "Notes are too long.";
        return errors.Count == 0 ? null : errors;
    }

    private async Task<SubscriptionDto> GetSubscriptionDtoAsync(Guid subscriptionId, CancellationToken ct)
    {
        var sub = await db.Subscriptions.AsNoTracking()
            .Include(x => x.ClientUser)
            .Include(x => x.Payments)
            .FirstAsync(x => x.Id == subscriptionId, ct);
        return MapSubscription(sub, clock.Today);
    }

    private static SubscriptionPlanDto MapPlan(SubscriptionPlan p) =>
        new(p.Id, p.Name, p.Description, p.DefaultDurationDays, p.IsActive, p.CreatedAtUtc, p.UpdatedAtUtc);

    private static PaymentDto MapPayment(Payment p) =>
        new(p.Id, p.SubscriptionId, p.ClientUserId, p.AmountEgp, p.PaidOn, p.Method, p.Reference, p.Notes, p.IsVoided, p.VoidReason, p.VoidedAtUtc, p.CreatedAtUtc);

    private static SubscriptionDto MapSubscription(Subscription s, DateOnly today)
    {
        var (effectiveStatus, daysRemaining, paidTotal, balanceDue, paymentStatus) = Compute(s, today);
        var payments = s.Payments.OrderByDescending(x => x.PaidOn).ThenByDescending(x => x.CreatedAtUtc).Select(MapPayment).ToList();
        return new SubscriptionDto(
            s.Id, s.ClientUserId, s.ClientUser.FullName, s.ClientUser.Email,
            s.PlanId, s.PlanName, s.StartDate, s.EndDate, s.PriceEgp,
            s.Status, effectiveStatus, daysRemaining, s.PausedOn, s.Notes,
            paidTotal, balanceDue, paymentStatus, s.CreatedAtUtc, s.UpdatedAtUtc, payments);
    }

    private static ClientSubscriptionDto MapClientSubscription(Subscription s, DateOnly today)
    {
        var (effectiveStatus, daysRemaining, paidTotal, balanceDue, paymentStatus) = Compute(s, today);
        var payments = s.Payments.Where(x => !x.IsVoided)
            .OrderByDescending(x => x.PaidOn).ThenByDescending(x => x.CreatedAtUtc)
            .Select(x => new ClientPaymentDto(x.Id, x.SubscriptionId, x.AmountEgp, x.PaidOn, x.Method, x.Reference, x.CreatedAtUtc))
            .ToList();
        return new ClientSubscriptionDto(
            s.Id, s.PlanId, s.PlanName, s.StartDate, s.EndDate, s.PriceEgp,
            s.Status.ToString(), effectiveStatus, daysRemaining,
            paidTotal, balanceDue, paymentStatus, payments);
    }

    private record SubscriptionLite(string EffectiveStatus, int DaysRemaining, string PaymentStatus);
    private static SubscriptionLite MapSubscriptionLite(Subscription s, DateOnly today)
    {
        var (effectiveStatus, daysRemaining, _, _, paymentStatus) = Compute(s, today);
        return new SubscriptionLite(effectiveStatus, daysRemaining, paymentStatus);
    }

    private static (string EffectiveStatus, int DaysRemaining, decimal PaidTotal, decimal? BalanceDue, string PaymentStatus) Compute(Subscription s, DateOnly today)
    {
        var effectiveStatus = s.Status switch
        {
            SubscriptionStatus.Cancelled => "Cancelled",
            SubscriptionStatus.Paused => "Paused",
            SubscriptionStatus.Active when s.EndDate < today => "Expired",
            _ => "Active"
        };

        var daysRemaining = effectiveStatus is "Active" or "Paused"
            ? Math.Max(0, s.EndDate.DayNumber - today.DayNumber)
            : 0;

        var paidTotal = s.Payments.Where(p => !p.IsVoided).Sum(p => p.AmountEgp);
        decimal? balanceDue = s.PriceEgp.HasValue ? Math.Max(0, s.PriceEgp.Value - paidTotal) : null;
        var paymentStatus = !s.PriceEgp.HasValue
            ? "NoPriceSet"
            : paidTotal <= 0 ? "Unpaid"
            : paidTotal < s.PriceEgp.Value ? "PartiallyPaid"
            : "Paid";

        return (effectiveStatus, daysRemaining, paidTotal, balanceDue, paymentStatus);
    }

    private static bool TryParseMonth(string month, out DateOnly start, out DateOnly end)
    {
        // expected YYYY-MM
        start = default; end = default;
        if (DateOnly.TryParseExact(month + "-01", "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var s))
        {
            start = s;
            end = s.AddMonths(1);
            return true;
        }
        return false;
    }

    private static string Csv(string? value)
    {
        var v = value ?? string.Empty;
        // Neutralize spreadsheet formula injection
        if (v.Length > 0 && (v[0] == '=' || v[0] == '+' || v[0] == '-' || v[0] == '@' || v[0] == '\t' || v[0] == '\r'))
            v = "'" + v;
        if (v.Contains('"') || v.Contains(',') || v.Contains('\n') || v.Contains('\r'))
            return "\"" + v.Replace("\"", "\"\"") + "\"";
        return v;
    }

    private static string? NormalizeOptional(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        var t = value.Trim();
        return t.Length == 0 ? null : t;
    }

    private static SubscriptionOperationResult<T> Ok<T>(T data) => new(true, data);
    private static SubscriptionOperationResult<T> Fail<T>(string code, string message, IReadOnlyDictionary<string, string>? fieldErrors = null) =>
        new(false, default, code, message, fieldErrors);
}
