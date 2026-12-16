using ShihabShaaban.Application.DTOs.Clients;

namespace ShihabShaaban.Application.Interfaces;

public record ClientOperationResult(bool Succeeded, ClientProfileDto? Client = null, string? ErrorCode = null, string? ErrorMessage = null);

public interface IClientManagementService
{
    Task<PagedClientsResult> GetClientsAsync(ClientListQuery query, CancellationToken ct);
    Task<ClientProfileDto?> GetClientByIdAsync(Guid clientUserId, CancellationToken ct);
    Task<ClientOperationResult> CreateClientAsync(CreateClientRequest request, CancellationToken ct);
    Task<ClientOperationResult> UpdateClientAsync(Guid clientUserId, UpdateClientRequest request, CancellationToken ct);
    Task<ClientOperationResult> UpdateClientStatusAsync(Guid clientUserId, bool isActive, CancellationToken ct);
    Task<ClientDashboardDto?> GetDashboardAsync(Guid clientUserId, CancellationToken ct);
}
