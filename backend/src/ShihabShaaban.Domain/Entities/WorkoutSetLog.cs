namespace ShihabShaaban.Domain.Entities;

public class WorkoutSetLog
{
    public Guid Id { get; set; }
    public Guid SessionId { get; set; }
    public Guid DayExerciseId { get; set; }
    public int SetNumber { get; set; }
    public int? Reps { get; set; }
    public decimal? WeightKg { get; set; }
    public int? DurationSeconds { get; set; }
    public int? Rpe { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }

    public WorkoutSession Session { get; set; } = null!;
    public ClientWorkoutDayExercise DayExercise { get; set; } = null!;
}
