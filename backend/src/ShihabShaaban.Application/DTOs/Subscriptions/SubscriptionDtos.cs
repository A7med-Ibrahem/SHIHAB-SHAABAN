using System.ComponentModel.DataAnnotations;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Application.DTOs.Subscriptions;

public record SubscriptionPlanDto(
    Guid Id,
    string Name,
    string? Description,
    int? DefaultDurationDays,
    bool IsActive,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public record CreateSubscriptionPlanRequest(
    [Required, MaxLength(200), MinLength(2)] string Name,
    [MaxLength(1000)] string? Description,
    [Range(1, 1100)] int? DefaultDurationDays);

public record UpdateSubscriptionPlanRequest(
    [Required, MaxLength(200), MinLength(2)] string Name,
    [MaxLength(1000)] string? Description,
    [Range(1, 1100)] int? DefaultDurationDays);

public record SetSubscriptionPlanActiveRequest(bool IsActive);

public record PaymentDto(
    Guid Id,
    Guid SubscriptionId,
    Guid ClientUserId,
    decimal AmountEgp,
    DateOnly PaidOn,
    PaymentMethod Method,
    string? Reference,
    string? Notes,
    bool IsVoided,
    string? VoidReason,
    DateTime? VoidedAtUtc,
    DateTime CreatedAtUtc);

public record ClientPaymentDto(
    Guid Id,
    Guid SubscriptionId,
    decimal AmountEgp,
    DateOnly PaidOn,
    PaymentMethod Method,
    string? Reference,
    DateTime CreatedAtUtc);

public record SubscriptionDto(
    Guid Id,
    Guid ClientUserId,
    string ClientFullName,
    string ClientEmail,
    Guid? PlanId,
    string PlanName,
    DateOnly StartDate,
    DateOnly EndDate,
    decimal? PriceEgp,
    SubscriptionStatus Status,
    string EffectiveStatus,
    int DaysRemaining,
    DateOnly? PausedOn,
    string? Notes,
    decimal PaidTotal,
    decimal? BalanceDue,
    string PaymentStatus,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc,
    IReadOnlyList<PaymentDto> Payments);

public record ClientSubscriptionDto(
    Guid Id,
    Guid? PlanId,
    string PlanName,
    DateOnly StartDate,
    DateOnly EndDate,
    decimal? PriceEgp,
    string Status,
    string EffectiveStatus,
    int DaysRemaining,
    decimal PaidTotal,
    decimal? BalanceDue,
    string PaymentStatus,
    IReadOnlyList<ClientPaymentDto> Payments);

public record ClientSubscriptionViewDto(
    ClientSubscriptionDto? Current,
    IReadOnlyList<ClientSubscriptionDto> History);

public record CreateSubscriptionRequest(
    Guid? PlanId,
    [MaxLength(200)] string? PlanName,
    DateOnly? StartDate,
    DateOnly? EndDate,
    [Range(typeof(decimal), "0", "999999999")] decimal? PriceEgp,
    [MaxLength(2000)] string? Notes);

public record UpdateSubscriptionRequest(
    Guid? PlanId,
    [MaxLength(200)] string? PlanName,
    [Required] DateOnly StartDate,
    [Required] DateOnly EndDate,
    [Range(typeof(decimal), "0", "999999999")] decimal? PriceEgp,
    [MaxLength(2000)] string? Notes,
    SubscriptionStatus Status);

public record UpdateSubscriptionStatusRequest(
    [Required] SubscriptionStatus Status);

public record RenewSubscriptionRequest(
    [Required, Range(typeof(decimal), "0", "999999999")] decimal? PriceEgp,
    [MaxLength(2000)] string? Notes);

public record CreatePaymentRequest(
    [Required, Range(typeof(decimal), "0.01", "999999999")] decimal AmountEgp,
    [Required] DateOnly PaidOn,
    [Required] PaymentMethod Method,
    [MaxLength(100)] string? Reference,
    [MaxLength(1000)] string? Notes);

public record VoidPaymentRequest(
    [Required, MaxLength(500), MinLength(2)] string Reason);

public record SubscriptionListQuery(
    string? Search = null,
    string? EffectiveStatus = null,
    string? PaymentStatus = null,
    int? ExpiringWithinDays = null,
    Guid? PlanId = null,
    string? Sort = "endDateAsc",
    int Page = 1,
    int PageSize = 20);

public record PagedSubscriptionsResult(
    IReadOnlyList<SubscriptionDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);

public record PaymentListQuery(
    string? Month = null,
    string? Method = null,
    bool? Voided = null,
    string? Search = null,
    int Page = 1,
    int PageSize = 20);

public record PaymentListItemDto(
    Guid Id,
    Guid SubscriptionId,
    Guid ClientUserId,
    string ClientFullName,
    string ClientEmail,
    string PlanName,
    decimal AmountEgp,
    DateOnly PaidOn,
    PaymentMethod Method,
    string? Reference,
    string? Notes,
    bool IsVoided,
    string? VoidReason,
    DateTime? VoidedAtUtc,
    DateTime CreatedAtUtc);

public record PagedPaymentsResult(
    IReadOnlyList<PaymentListItemDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages,
    decimal TotalAmountEgp);

public record SubscriptionSummaryDto(
    int ActiveCount,
    int ExpiringWithin7DaysCount,
    int ExpiredCount,
    int UnpaidOrPartialCount,
    decimal RevenueThisMonthEgp,
    decimal RevenueTotalEgp);
