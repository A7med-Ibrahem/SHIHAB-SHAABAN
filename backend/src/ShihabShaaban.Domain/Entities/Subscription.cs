using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Domain.Entities;

public class Subscription
{
    public Guid Id { get; set; }
    public Guid ClientUserId { get; set; }
    public Guid? PlanId { get; set; }
    public string PlanName { get; set; } = string.Empty;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public decimal? PriceEgp { get; set; }
    public SubscriptionStatus Status { get; set; }
    public DateOnly? PausedOn { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }

    public User ClientUser { get; set; } = null!;
    public SubscriptionPlan? Plan { get; set; }
    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}
