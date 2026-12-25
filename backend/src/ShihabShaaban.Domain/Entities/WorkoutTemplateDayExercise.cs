namespace ShihabShaaban.Domain.Entities;

public class WorkoutTemplateDayExercise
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

    public WorkoutTemplateDay Day { get; set; } = null!;
    public Exercise? Exercise { get; set; }
}
