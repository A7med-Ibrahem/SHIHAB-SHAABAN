using ShihabShaaban.Application.DTOs.Contact;

namespace ShihabShaaban.Application.Interfaces;

public interface IContactMessageService
{
    Task<ContactMessageDto> CreateAsync(CreateContactMessageRequest request, CancellationToken ct);
    Task<PagedResult<ContactMessageDto>> GetAsync(ContactMessageQuery query, CancellationToken ct);
    Task<ContactMessageSummaryDto> GetSummaryAsync(CancellationToken ct);
    Task<ContactMessageDto?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<ContactMessageDto?> UpdateStatusAsync(Guid id, string status, CancellationToken ct);
}
