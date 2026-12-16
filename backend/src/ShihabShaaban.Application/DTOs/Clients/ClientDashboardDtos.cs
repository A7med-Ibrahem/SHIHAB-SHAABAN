namespace ShihabShaaban.Application.DTOs.Clients;

public record ClientDashboardDto(
    ClientDashboardProfileDto Profile,
    ClientProfileCompletionDto ProfileCompletion);

public record ClientDashboardProfileDto(
    Guid Id,
    string FullName,
    string Email,
    string? PhoneNumber,
    DateOnly? DateOfBirth,
    string? Gender,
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
