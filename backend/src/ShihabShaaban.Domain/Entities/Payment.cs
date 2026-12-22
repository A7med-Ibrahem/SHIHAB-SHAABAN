using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Domain.Entities;

public class Payment
{
    public Guid Id { get; set; }
    public Guid SubscriptionId { get; set; }
    public Guid ClientUserId { get; set; }
    public decimal AmountEgp { get; set; }
    public DateOnly PaidOn { get; set; }
    public PaymentMethod Method { get; set; }
    public string? Reference { get; set; }
    public string? Notes { get; set; }
    public bool IsVoided { get; set; }
    public string? VoidReason { get; set; }
    public DateTime? VoidedAtUtc { get; set; }
    public DateTime CreatedAtUtc { get; set; }

    public Subscription Subscription { get; set; } = null!;
    public User ClientUser { get; set; } = null!;
}
