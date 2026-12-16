using System.ComponentModel.DataAnnotations;

namespace ShihabShaaban.Application.DTOs.Contact;

public record CreateContactMessageRequest(
    [Required, MaxLength(200), MinLength(2)] string FullName,
    [Required, EmailAddress, MaxLength(256)] string Email,
    [MaxLength(30)] string? PhoneNumber,
    [Required, MaxLength(200), MinLength(3)] string Subject,
    [Required, MaxLength(4000), MinLength(10)] string Message);

public record ContactMessageDto(Guid Id, string FullName, string Email, string? PhoneNumber, string Subject, string Message, string Status, DateTime CreatedAtUtc);

public record UpdateContactMessageStatusRequest([Required, MaxLength(30)] string Status);

public record ContactMessageQuery(
    string? Status = null,
    string? Search = null,
    string? Sort = "newest",
    int Page = 1,
    int PageSize = 20);

public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount, int TotalPages);

public record ContactMessageSummaryDto(int Total, int New, int Read, int Replied, int Archived);
