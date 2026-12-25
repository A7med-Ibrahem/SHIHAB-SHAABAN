using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Domain.Entities;

public class ClientWorkoutDay
{
    public Guid Id { get; set; }
    public Guid PlanId { get; set; }
    public int Order { get; set; }
    public string Name { get; set; } = string.Empty;
    public Weekday? Weekday { get; set; }
    public string? Notes { get; set; }
    public bool IsRemoved { get; set; }
    public DateTime? RemovedAtUtc { get; set; }

    public ClientWorkoutPlan Plan { get; set; } = null!;
    public ICollection<ClientWorkoutDayExercise> Exercises { get; set; } = new List<ClientWorkoutDayExercise>();
    public ICollection<WorkoutSession> Sessions { get; set; } = new List<WorkoutSession>();
}
