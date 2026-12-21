using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Application.DTOs.Clients;

public record ClientDashboardDto(
    ClientDashboardProfileDto Profile,
    ClientProfileCompletionDto ProfileCompletion);

/// <summary>Dashboard projection is client-facing and never includes CoachNotes.</summary>
public record ClientDashboardProfileDto(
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
    string? WhatsAppNumber,
    string? EmergencyContactName,
    string? EmergencyContactPhone,
    bool IsActive,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public record ClientProfileCompletionDto(
    int Percentage,
    int CompletedCount,
    int TotalCount,
    IReadOnlyList<ClientProfileCompletionItemDto> Items);

public record ClientProfileCompletionItemDto(
    string Key,
    bool Completed);
