using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Domain.Entities;

public class ClientProfile
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string? PhoneNumber { get; set; }
    public DateOnly? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? CoachNotes { get; set; }

    // Phase 1 profile enrichment. All fields are nullable so existing rows remain valid.
    public decimal? HeightCm { get; set; }
    public ClientGoal? PrimaryGoal { get; set; }
    public string? GoalDetails { get; set; }
    public ExperienceLevel? ExperienceLevel { get; set; }
    public TrainingLocation? TrainingLocation { get; set; }
    public int? TrainingDaysPerWeek { get; set; }
    public string? HealthNotes { get; set; }
    public string? WhatsAppNumber { get; set; }
    public string? EmergencyContactName { get; set; }
    public string? EmergencyContactPhone { get; set; }

    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }

    public User User { get; set; } = null!;
}
