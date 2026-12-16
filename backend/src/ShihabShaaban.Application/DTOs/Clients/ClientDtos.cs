using System.ComponentModel.DataAnnotations;

namespace ShihabShaaban.Application.DTOs.Clients;

public record ClientListItemDto(
    Guid Id,
    string FullName,
    string Email,
    string? PhoneNumber,
    bool IsActive,
    DateTime CreatedAtUtc);

public record ClientProfileDto(
    Guid Id,
    string FullName,
    string Email,
    string? PhoneNumber,
    DateOnly? DateOfBirth,
    string? Gender,
    string? CoachNotes,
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
    [MaxLength(4000)] string? CoachNotes);

public record UpdateClientRequest(
    [Required, MaxLength(200), MinLength(2)] string FullName,
    [Required, EmailAddress, MaxLength(256)] string Email,
    [MaxLength(30)] string? PhoneNumber,
    DateOnly? DateOfBirth,
    [MaxLength(30)] string? Gender,
    [MaxLength(4000)] string? CoachNotes);

public record UpdateClientStatusRequest(bool IsActive);

public record PagedClientsResult(
    IReadOnlyList<ClientListItemDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);
