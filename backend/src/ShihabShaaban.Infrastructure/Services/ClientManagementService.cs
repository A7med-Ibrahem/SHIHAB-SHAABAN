using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Application.DTOs.Clients;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Data;

namespace ShihabShaaban.Infrastructure.Services;

public class ClientManagementService(AppDbContext db, IPasswordHasher passwordHasher) : IClientManagementService
{
    public async Task<PagedClientsResult> GetClientsAsync(ClientListQuery query, CancellationToken ct)
    {
        var page = query.Page < 1 ? 1 : query.Page;
        var pageSize = query.PageSize < 1 ? 20 : Math.Min(query.PageSize, 100);

        IQueryable<User> q = db.Users
            .AsNoTracking()
            .Include(x => x.ClientProfile)
            .Where(x => x.Role == UserRole.Client);

        if (!string.IsNullOrWhiteSpace(query.Status))
        {
            if (string.Equals(query.Status, "active", StringComparison.OrdinalIgnoreCase))
                q = q.Where(x => x.IsActive);
            else if (string.Equals(query.Status, "inactive", StringComparison.OrdinalIgnoreCase))
                q = q.Where(x => !x.IsActive);
        }

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLower();
            q = q.Where(x =>
                x.FullName.ToLower().Contains(term) ||
                x.Email.ToLower().Contains(term) ||
                (x.ClientProfile != null && x.ClientProfile.PhoneNumber != null && x.ClientProfile.PhoneNumber.ToLower().Contains(term)));
        }

        q = string.Equals(query.Sort, "oldest", StringComparison.OrdinalIgnoreCase)
            ? q.OrderBy(x => x.CreatedAtUtc).ThenBy(x => x.Id)
            : q.OrderByDescending(x => x.CreatedAtUtc).ThenByDescending(x => x.Id);

        var totalCount = await q.CountAsync(ct);
        var totalPages = Math.Max(1, (int)Math.Ceiling(totalCount / (double)pageSize));
        if (page > totalPages) page = totalPages;

        var items = await q
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(x => new ClientListItemDto(
                x.Id,
                x.FullName,
                x.Email,
                x.ClientProfile != null ? x.ClientProfile.PhoneNumber : null,
                x.IsActive,
                x.CreatedAtUtc))
            .ToListAsync(ct);

        return new PagedClientsResult(items, page, pageSize, totalCount, totalPages);
    }

    public async Task<ClientProfileDto?> GetClientByIdAsync(Guid clientUserId, CancellationToken ct)
    {
        var user = await db.Users
            .AsNoTracking()
            .Include(x => x.ClientProfile)
            .FirstOrDefaultAsync(x => x.Id == clientUserId && x.Role == UserRole.Client, ct);

        return user is null ? null : Map(user);
    }

    public async Task<ClientOperationResult> CreateClientAsync(CreateClientRequest request, CancellationToken ct)
    {
        var fullName = request.FullName.Trim();
        var email = request.Email.Trim();
        var normalizedEmail = NormalizeEmail(email);
        var phone = NormalizeOptional(request.PhoneNumber);
        var gender = NormalizeOptional(request.Gender);
        var coachNotes = NormalizeOptional(request.CoachNotes);

        if (string.IsNullOrWhiteSpace(fullName) || string.IsNullOrWhiteSpace(email))
            return Fail("validation_error", "Full name and email are required.");

        var exists = await db.Users.AnyAsync(x => x.NormalizedEmail == normalizedEmail, ct);
        if (exists)
            return Fail("duplicate_email", "A user with this email already exists.");

        var now = DateTime.UtcNow;
        var user = new User
        {
            Id = Guid.NewGuid(),
            FullName = fullName,
            Email = email,
            NormalizedEmail = normalizedEmail,
            PasswordHash = passwordHasher.HashPassword(request.TemporaryPassword),
            Role = UserRole.Client,
            IsActive = true,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };

        var profile = new ClientProfile
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            PhoneNumber = phone,
            DateOfBirth = request.DateOfBirth,
            Gender = gender,
            CoachNotes = coachNotes,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };

        db.Users.Add(user);
        db.ClientProfiles.Add(profile);

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            // Handle unique-index race.
            var existsAfter = await db.Users.AsNoTracking().AnyAsync(x => x.NormalizedEmail == normalizedEmail, ct);
            if (existsAfter)
                return Fail("duplicate_email", "A user with this email already exists.");
            throw;
        }

        user.ClientProfile = profile;
        return new ClientOperationResult(true, Client: Map(user));
    }

    public async Task<ClientOperationResult> UpdateClientAsync(Guid clientUserId, UpdateClientRequest request, CancellationToken ct)
    {
        var user = await db.Users
            .Include(x => x.ClientProfile)
            .FirstOrDefaultAsync(x => x.Id == clientUserId && x.Role == UserRole.Client, ct);

        if (user is null)
            return Fail("not_found", "Client not found.");

        var fullName = request.FullName.Trim();
        var email = request.Email.Trim();
        var normalizedEmail = NormalizeEmail(email);

        if (string.IsNullOrWhiteSpace(fullName) || string.IsNullOrWhiteSpace(email))
            return Fail("validation_error", "Full name and email are required.");

        var duplicate = await db.Users.AnyAsync(x => x.NormalizedEmail == normalizedEmail && x.Id != clientUserId, ct);
        if (duplicate)
            return Fail("duplicate_email", "A user with this email already exists.");

        var now = DateTime.UtcNow;
        user.FullName = fullName;
        user.Email = email;
        user.NormalizedEmail = normalizedEmail;
        user.UpdatedAtUtc = now;

        if (user.ClientProfile is null)
        {
            user.ClientProfile = new ClientProfile
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                CreatedAtUtc = now,
            };
            db.ClientProfiles.Add(user.ClientProfile);
        }

        user.ClientProfile.PhoneNumber = NormalizeOptional(request.PhoneNumber);
        user.ClientProfile.DateOfBirth = request.DateOfBirth;
        user.ClientProfile.Gender = NormalizeOptional(request.Gender);
        user.ClientProfile.CoachNotes = NormalizeOptional(request.CoachNotes);
        user.ClientProfile.UpdatedAtUtc = now;

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            var existsAfter = await db.Users.AsNoTracking().AnyAsync(x => x.NormalizedEmail == normalizedEmail && x.Id != clientUserId, ct);
            if (existsAfter)
                return Fail("duplicate_email", "A user with this email already exists.");
            throw;
        }

        return new ClientOperationResult(true, Client: Map(user));
    }

    public async Task<ClientOperationResult> UpdateClientStatusAsync(Guid clientUserId, bool isActive, CancellationToken ct)
    {
        var user = await db.Users
            .Include(x => x.ClientProfile)
            .FirstOrDefaultAsync(x => x.Id == clientUserId && x.Role == UserRole.Client, ct);

        if (user is null)
            return Fail("not_found", "Client not found.");

        var now = DateTime.UtcNow;
        user.IsActive = isActive;
        user.UpdatedAtUtc = now;
        if (user.ClientProfile is not null)
            user.ClientProfile.UpdatedAtUtc = now;

        // Revoke refresh tokens when deactivating to cut sessions promptly.
        if (!isActive)
        {
            var activeTokens = await db.RefreshTokens
                .Where(x => x.UserId == user.Id && x.RevokedAtUtc == null && x.ExpiresAtUtc > now)
                .ToListAsync(ct);
            foreach (var token in activeTokens)
            {
                token.RevokedAtUtc = now;
                token.RevocationReason = "account_deactivated";
            }
        }

        await db.SaveChangesAsync(ct);
        return new ClientOperationResult(true, Client: Map(user));
    }

    public async Task<ClientDashboardDto?> GetDashboardAsync(Guid clientUserId, CancellationToken ct)
    {
        var user = await db.Users
            .AsNoTracking()
            .Include(x => x.ClientProfile)
            .FirstOrDefaultAsync(x => x.Id == clientUserId && x.Role == UserRole.Client, ct);

        if (user is null) return null;

        var profile = new ClientDashboardProfileDto(
            user.Id,
            user.FullName,
            user.Email,
            user.ClientProfile?.PhoneNumber,
            user.ClientProfile?.DateOfBirth,
            user.ClientProfile?.Gender,
            user.IsActive,
            user.CreatedAtUtc,
            user.UpdatedAtUtc);

        var items = new List<ClientProfileCompletionItemDto>
        {
            new("fullName", !string.IsNullOrWhiteSpace(user.FullName)),
            new("email", !string.IsNullOrWhiteSpace(user.Email)),
            new("phoneNumber", !string.IsNullOrWhiteSpace(user.ClientProfile?.PhoneNumber)),
            new("dateOfBirth", user.ClientProfile?.DateOfBirth is not null),
            new("gender", !string.IsNullOrWhiteSpace(user.ClientProfile?.Gender)),
        };

        var completed = items.Count(x => x.Completed);
        var total = items.Count;
        var percentage = total == 0 ? 0 : (int)Math.Round((completed * 100.0) / total);

        return new ClientDashboardDto(profile, new ClientProfileCompletionDto(percentage, completed, total, items));
    }

    private static string NormalizeEmail(string email) => email.Trim().ToUpperInvariant();

    private static string? NormalizeOptional(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        var trimmed = value.Trim();
        return trimmed.Length == 0 ? null : trimmed;
    }

    private static ClientOperationResult Fail(string code, string message) => new(false, ErrorCode: code, ErrorMessage: message);

    private static ClientProfileDto Map(User user) =>
        new(
            user.Id,
            user.FullName,
            user.Email,
            user.ClientProfile?.PhoneNumber,
            user.ClientProfile?.DateOfBirth,
            user.ClientProfile?.Gender,
            user.ClientProfile?.CoachNotes,
            user.IsActive,
            user.CreatedAtUtc,
            user.UpdatedAtUtc);
}
