using ShihabShaaban.Application.DTOs.Subscriptions;

namespace ShihabShaaban.Application.Interfaces;

public record SubscriptionOperationResult<T>(
    bool Succeeded,
    T? Data = default,
    string? ErrorCode = null,
    string? ErrorMessage = null,
    IReadOnlyDictionary<string, string>? FieldErrors = null);

public interface ISubscriptionService
{
    // Plans
    Task<IReadOnlyList<SubscriptionPlanDto>> GetPlansAsync(bool includeInactive, CancellationToken ct);
    Task<SubscriptionOperationResult<SubscriptionPlanDto>> CreatePlanAsync(CreateSubscriptionPlanRequest request, CancellationToken ct);
    Task<SubscriptionOperationResult<SubscriptionPlanDto>> UpdatePlanAsync(Guid id, UpdateSubscriptionPlanRequest request, CancellationToken ct);
    Task<SubscriptionOperationResult<SubscriptionPlanDto>> SetPlanActiveAsync(Guid id, bool isActive, CancellationToken ct);

    // Coach subscriptions
    Task<IReadOnlyList<SubscriptionDto>> GetClientSubscriptionsAsync(Guid clientUserId, CancellationToken ct);
    Task<PagedSubscriptionsResult> GetSubscriptionsAsync(SubscriptionListQuery query, CancellationToken ct);
    Task<SubscriptionSummaryDto> GetSummaryAsync(CancellationToken ct);
    Task<SubscriptionOperationResult<SubscriptionDto>> CreateSubscriptionAsync(Guid clientUserId, CreateSubscriptionRequest request, CancellationToken ct);
    Task<SubscriptionOperationResult<SubscriptionDto>> UpdateSubscriptionAsync(Guid subscriptionId, UpdateSubscriptionRequest request, CancellationToken ct);
    Task<SubscriptionOperationResult<SubscriptionDto>> UpdateSubscriptionStatusAsync(Guid subscriptionId, UpdateSubscriptionStatusRequest request, CancellationToken ct);
    Task<SubscriptionOperationResult<SubscriptionDto>> RenewSubscriptionAsync(Guid subscriptionId, RenewSubscriptionRequest request, CancellationToken ct);

    // Payments
    Task<SubscriptionOperationResult<PaymentDto>> CreatePaymentAsync(Guid subscriptionId, CreatePaymentRequest request, CancellationToken ct);
    Task<SubscriptionOperationResult<PaymentDto>> VoidPaymentAsync(Guid paymentId, VoidPaymentRequest request, CancellationToken ct);
    Task<PagedPaymentsResult> GetPaymentsAsync(PaymentListQuery query, CancellationToken ct);
    Task<string> ExportPaymentsCsvAsync(PaymentListQuery query, CancellationToken ct);

    // Client
    Task<ClientSubscriptionViewDto> GetMySubscriptionAsync(Guid clientUserId, CancellationToken ct);
}
