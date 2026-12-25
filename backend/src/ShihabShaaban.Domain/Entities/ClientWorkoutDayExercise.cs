namespace ShihabShaaban.Domain.Entities;

public class ClientWorkoutDayExercise
{
    public Guid Id { get; set; }
    public Guid DayId { get; set; }
    public int Order { get; set; }
    public Guid? ExerciseId { get; set; }
    public string ExerciseName { get; set; } = string.Empty;
    public int Sets { get; set; }
    public int? RepsMin { get; set; }
    public int? RepsMax { get; set; }
    public int? DurationSeconds { get; set; }
    public int? RestSeconds { get; set; }
    public int? TargetRpe { get; set; }
    public string? Tempo { get; set; }
    public string? SupersetGroup { get; set; }
    public string? Notes { get; set; }
    public bool IsRemoved { get; set; }
    public DateTime? RemovedAtUtc { get; set; }

    public ClientWorkoutDay Day { get; set; } = null!;
    public Exercise? Exercise { get; set; }
    public ICollection<WorkoutSetLog> SetLogs { get; set; } = new List<WorkoutSetLog>();
}
