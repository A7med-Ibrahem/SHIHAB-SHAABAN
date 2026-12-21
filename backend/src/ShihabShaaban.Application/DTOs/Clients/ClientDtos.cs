using System.ComponentModel.DataAnnotations;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Application.DTOs.Clients;

/// <summary>
/// Profile fields shared by coach-managed and client self-service write models.
/// CoachNotes is intentionally absent: it must never be accepted from a client.
/// </summary>
public interface IClientProfileFields
{
    string? PhoneNumber { get; }
    DateOnly? DateOfBirth { get; }
    string? Gender { get; }
    decimal? HeightCm { get; }
    ClientGoal? PrimaryGoal { get; }
    string? GoalDetails { get; }
    ExperienceLevel? ExperienceLevel { get; }
    TrainingLocation? TrainingLocation { get; }
    int? TrainingDaysPerWeek { get; }
    string? HealthNotes { get; }
    string? WhatsAppNumber { get; }
    string? EmergencyContactName { get; }
    string? EmergencyContactPhone { get; }
}

public record ClientListItemDto(
    Guid Id,
    string FullName,
    string Email,
    string? PhoneNumber,
    bool IsActive,
    DateTime CreatedAtUtc);

/// <summary>Coach-facing profile. Includes coach-only notes; never returned to a client.</summary>
public record ClientProfileDto(
    Guid Id,
    string FullName,
    string Email,
    string? PhoneNumber,
    DateOnly? DateOfBirth,
    string? Gender,
    string? CoachNotes,
    decimal? HeightCm,
    ClientGoal? PrimaryGoal,
    string? GoalDetails,
    ExperienceLevel? ExperienceLevel,
    TrainingLocation? TrainingLocation,
    int? TrainingDaysPerWeek,
    string? HealthNotes,
    [property: System.Text.Json.Serialization.JsonPropertyName("whatsappNumber")]
    string? WhatsAppNumber,
    string? EmergencyContactName,
    string? EmergencyContactPhone,
    bool IsActive,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

/// <summary>Client-facing profile. Deliberately has no CoachNotes field.</summary>
public record ClientSelfProfileDto(
    Guid Id,
    string FullName,
    string Email,
    string? PhoneNumber,
    DateOnly? DateOfBirth,
    string? Gender,
    decimal? HeightCm,
    ClientGoal? PrimaryGoal,
    string? GoalDetails,
    ExperienceLevel? ExperienceLevel,
    TrainingLocation? TrainingLocation,
    int? TrainingDaysPerWeek,
    string? HealthNotes,
    [property: System.Text.Json.Serialization.JsonPropertyName("whatsappNumber")]
    string? WhatsAppNumber,
    string? EmergencyContactName,
    string? EmergencyContactPhone,
    bool IsActive,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public record ClientListQuery(
    string? Search = null,
    string? Status = null,
    string? Sort = "newest",
    int Page = 1,
    int PageSize = 20);

public record CreateClientRequest(
    [Required, MaxLength(200), MinLength(2)] string FullName,
    [Required, EmailAddress, MaxLength(256)] string Email,
    [Required, MinLength(8), MaxLength(128)] string TemporaryPassword,
    [MaxLength(30)] string? PhoneNumber,
    DateOnly? DateOfBirth,
    [MaxLength(30)] string? Gender,
    [MaxLength(4000)] string? CoachNotes,
    [Range(typeof(decimal), "100", "250")] decimal? HeightCm = null,
    ClientGoal? PrimaryGoal = null,
    [MaxLength(1000)] string? GoalDetails = null,
    ExperienceLevel? ExperienceLevel = null,
    TrainingLocation? TrainingLocation = null,
    [Range(1, 7)] int? TrainingDaysPerWeek = null,
    [MaxLength(2000)] string? HealthNotes = null,
    [property: System.Text.Json.Serialization.JsonPropertyName("whatsappNumber")]
    [MaxLength(30)] string? WhatsAppNumber = null,
    [MaxLength(200)] string? EmergencyContactName = null,
    [MaxLength(30)] string? EmergencyContactPhone = null) : IClientProfileFields;

public record UpdateClientRequest(
    [Required, MaxLength(200), MinLength(2)] string FullName,
    [Required, EmailAddress, MaxLength(256)] string Email,
    [MaxLength(30)] string? PhoneNumber,
    DateOnly? DateOfBirth,
    [MaxLength(30)] string? Gender,
    [MaxLength(4000)] string? CoachNotes,
    [Range(typeof(decimal), "100", "250")] decimal? HeightCm = null,
    ClientGoal? PrimaryGoal = null,
    [MaxLength(1000)] string? GoalDetails = null,
    ExperienceLevel? ExperienceLevel = null,
    TrainingLocation? TrainingLocation = null,
    [Range(1, 7)] int? TrainingDaysPerWeek = null,
    [MaxLength(2000)] string? HealthNotes = null,
    [property: System.Text.Json.Serialization.JsonPropertyName("whatsappNumber")]
    [MaxLength(30)] string? WhatsAppNumber = null,
    [MaxLength(200)] string? EmergencyContactName = null,
    [MaxLength(30)] string? EmergencyContactPhone = null) : IClientProfileFields;

public record UpdateClientSelfProfileRequest(
    [Required, MaxLength(200), MinLength(2)] string FullName,
    [MaxLength(30)] string? PhoneNumber,
    DateOnly? DateOfBirth,
    [MaxLength(30)] string? Gender,
    [Range(typeof(decimal), "100", "250")] decimal? HeightCm = null,
    ClientGoal? PrimaryGoal = null,
    [MaxLength(1000)] string? GoalDetails = null,
    ExperienceLevel? ExperienceLevel = null,
    TrainingLocation? TrainingLocation = null,
    [Range(1, 7)] int? TrainingDaysPerWeek = null,
    [MaxLength(2000)] string? HealthNotes = null,
    [property: System.Text.Json.Serialization.JsonPropertyName("whatsappNumber")]
    [MaxLength(30)] string? WhatsAppNumber = null,
    [MaxLength(200)] string? EmergencyContactName = null,
    [MaxLength(30)] string? EmergencyContactPhone = null) : IClientProfileFields;

public record UpdateClientStatusRequest(bool IsActive);

public record PagedClientsResult(
    IReadOnlyList<ClientListItemDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);
