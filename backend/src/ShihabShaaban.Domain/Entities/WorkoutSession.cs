using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Domain.Entities;

public class WorkoutSession
{
    public Guid Id { get; set; }
    public Guid ClientUserId { get; set; }
    public Guid PlanId { get; set; }
    public Guid DayId { get; set; }
    public DateOnly SessionDate { get; set; }
    public WorkoutSessionStatus Status { get; set; }
    public string? ClientNotes { get; set; }
    public DateTime StartedAtUtc { get; set; }
    public DateTime? CompletedAtUtc { get; set; }

    public User ClientUser { get; set; } = null!;
    public ClientWorkoutPlan Plan { get; set; } = null!;
    public ClientWorkoutDay Day { get; set; } = null!;
    public ICollection<WorkoutSetLog> SetLogs { get; set; } = new List<WorkoutSetLog>();
}
