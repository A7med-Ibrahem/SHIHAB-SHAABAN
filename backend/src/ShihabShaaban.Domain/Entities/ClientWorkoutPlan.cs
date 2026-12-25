using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Domain.Entities;

public class ClientWorkoutPlan
{
    public Guid Id { get; set; }
    public Guid ClientUserId { get; set; }
    public Guid? SourceTemplateId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? CoachNotes { get; set; }
    public WorkoutPlanStatus Status { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }

    public User ClientUser { get; set; } = null!;
    public WorkoutTemplate? SourceTemplate { get; set; }
    public ICollection<ClientWorkoutDay> Days { get; set; } = new List<ClientWorkoutDay>();
    public ICollection<WorkoutSession> Sessions { get; set; } = new List<WorkoutSession>();
}
