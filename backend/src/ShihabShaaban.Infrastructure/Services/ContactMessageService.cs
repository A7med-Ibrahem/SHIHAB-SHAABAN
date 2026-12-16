using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Application.DTOs.Contact;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Data;

namespace ShihabShaaban.Infrastructure.Services;

public class ContactMessageService(AppDbContext db) : IContactMessageService
{
    public async Task<ContactMessageDto> CreateAsync(CreateContactMessageRequest request, CancellationToken ct)
    {
        var entity = new ContactMessage
        {
            Id = Guid.NewGuid(),
            FullName = request.FullName.Trim(),
            Email = request.Email.Trim().ToLowerInvariant(),
            PhoneNumber = string.IsNullOrWhiteSpace(request.PhoneNumber) ? null : request.PhoneNumber.Trim(),
            Subject = request.Subject.Trim(),
            Message = request.Message.Trim(),
            Status = ContactMessageStatus.New,
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        };

        db.ContactMessages.Add(entity);
        await db.SaveChangesAsync(ct);
        return Map(entity);
    }

    public async Task<PagedResult<ContactMessageDto>> GetAsync(ContactMessageQuery query, CancellationToken ct)
    {
        var page = query.Page < 1 ? 1 : query.Page;
        var pageSize = query.PageSize < 1 ? 20 : Math.Min(query.PageSize, 100);

        IQueryable<ContactMessage> q = db.ContactMessages.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(query.Status) &&
            Enum.TryParse<ContactMessageStatus>(query.Status, true, out var status))
        {
            q = q.Where(x => x.Status == status);
        }

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLower();
            q = q.Where(x =>
                x.FullName.ToLower().Contains(term) ||
                x.Email.ToLower().Contains(term) ||
                x.Subject.ToLower().Contains(term) ||
                x.Message.ToLower().Contains(term));
        }

        q = string.Equals(query.Sort, "oldest", StringComparison.OrdinalIgnoreCase)
            ? q.OrderBy(x => x.CreatedAtUtc)
            : q.OrderByDescending(x => x.CreatedAtUtc);

        var totalCount = await q.CountAsync(ct);
        var totalPages = Math.Max(1, (int)Math.Ceiling(totalCount / (double)pageSize));
        if (page > totalPages) page = totalPages;

        var items = await q
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return new PagedResult<ContactMessageDto>(items.Select(Map).ToList(), page, pageSize, totalCount, totalPages);
    }

    public async Task<ContactMessageSummaryDto> GetSummaryAsync(CancellationToken ct)
    {
        var groups = await db.ContactMessages
            .AsNoTracking()
            .GroupBy(x => x.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        int Count(ContactMessageStatus s) => groups.FirstOrDefault(x => x.Status == s)?.Count ?? 0;
        var total = groups.Sum(x => x.Count);

        return new ContactMessageSummaryDto(
            total,
            Count(ContactMessageStatus.New),
            Count(ContactMessageStatus.Read),
            Count(ContactMessageStatus.Replied),
            Count(ContactMessageStatus.Archived));
    }

    public async Task<ContactMessageDto?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        var item = await db.ContactMessages.FirstOrDefaultAsync(x => x.Id == id, ct);
        return item is null ? null : Map(item);
    }

    public async Task<ContactMessageDto?> UpdateStatusAsync(Guid id, string status, CancellationToken ct)
    {
        if (!Enum.TryParse<ContactMessageStatus>(status, true, out var parsed))
            throw new ArgumentException("Invalid status.");

        var item = await db.ContactMessages.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (item is null) return null;

        item.Status = parsed;
        item.UpdatedAtUtc = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return Map(item);
    }

    private static ContactMessageDto Map(ContactMessage x) =>
        new(x.Id, x.FullName, x.Email, x.PhoneNumber, x.Subject, x.Message, x.Status.ToString(), x.CreatedAtUtc);
}
