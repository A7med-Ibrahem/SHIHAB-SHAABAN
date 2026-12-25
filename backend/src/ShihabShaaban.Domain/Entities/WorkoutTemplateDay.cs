namespace ShihabShaaban.Domain.Entities;

public class WorkoutTemplateDay
{
    public Guid Id { get; set; }
    public Guid TemplateId { get; set; }
    public int Order { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Notes { get; set; }

    public WorkoutTemplate Template { get; set; } = null!;
    public ICollection<WorkoutTemplateDayExercise> Exercises { get; set; } = new List<WorkoutTemplateDayExercise>();
}
