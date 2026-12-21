using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Application.DTOs.Clients;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Data;

namespace ShihabShaaban.Infrastructure.Services;

public class ClientManagementService(AppDbContext db, IPasswordHasher passwordHasher) : IClientManagementService
{
    private const string PasswordUpper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    private const string PasswordLower = "abcdefghijkmnopqrstuvwxyz";
    private const string PasswordDigits = "23456789";
    private const string PasswordSymbols = "!@#$%^&*";
    private const string PasswordAll = PasswordUpper + PasswordLower + PasswordDigits + PasswordSymbols;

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

        return user is null ? null : MapCoach(user);
    }

    public async Task<ClientOperationResult> CreateClientAsync(CreateClientRequest request, CancellationToken ct)
    {
        var fullName = request.FullName.Trim();
        var email = request.Email.Trim();
        var normalizedEmail = NormalizeEmail(email);

        var validation = ValidateProfileFields(request);
        if (validation is not null) return SelfFail(validation);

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
            // A coach-created client signs in with a temporary password and must replace it.
            MustChangePassword = true,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };

        var profile = new ClientProfile
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };
        ApplyProfileFields(profile, request);
        profile.CoachNotes = NormalizeOptional(request.CoachNotes);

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
        return new ClientOperationResult(true, Client: MapCoach(user));
    }

    public async Task<ClientOperationResult> UpdateClientAsync(Guid clientUserId, UpdateClientRequest request, CancellationToken ct)
    {
        var user = await db.Users
            .Include(x => x.ClientProfile)
            .FirstOrDefaultAsync(x => x.Id == clientUserId && x.Role == UserRole.Client, ct);

        if (user is null)
            return Fail("not_found", "Client not found.");

        var validation = ValidateProfileFields(request);
        if (validation is not null) return SelfFail(validation);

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

        ApplyProfileFields(user.ClientProfile, request);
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

        return new ClientOperationResult(true, Client: MapCoach(user));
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
            await RevokeActiveRefreshTokensAsync(user.Id, "account_deactivated", null, ct);

        await db.SaveChangesAsync(ct);
        return new ClientOperationResult(true, Client: MapCoach(user));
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
            user.ClientProfile?.HeightCm,
            user.ClientProfile?.PrimaryGoal,
            user.ClientProfile?.GoalDetails,
            user.ClientProfile?.ExperienceLevel,
            user.ClientProfile?.TrainingLocation,
            user.ClientProfile?.TrainingDaysPerWeek,
            user.ClientProfile?.HealthNotes,
            user.ClientProfile?.WhatsAppNumber,
            user.ClientProfile?.EmergencyContactName,
            user.ClientProfile?.EmergencyContactPhone,
            user.IsActive,
            user.CreatedAtUtc,
            user.UpdatedAtUtc);

        // Keep the existing five-item completion rule so dashboard and profile agree.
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

    public async Task<ClientSelfProfileDto?> GetClientSelfProfileAsync(Guid clientUserId, CancellationToken ct)
    {
        var user = await db.Users
            .AsNoTracking()
            .Include(x => x.ClientProfile)
            .FirstOrDefaultAsync(x => x.Id == clientUserId && x.Role == UserRole.Client, ct);

        return user is null ? null : MapSelf(user);
    }

    public async Task<ClientSelfProfileResult> UpdateClientSelfProfileAsync(
        Guid clientUserId,
        UpdateClientSelfProfileRequest request,
        CancellationToken ct)
    {
        var user = await db.Users
            .Include(x => x.ClientProfile)
            .FirstOrDefaultAsync(x => x.Id == clientUserId && x.Role == UserRole.Client && x.IsActive, ct);

        if (user is null)
            return new ClientSelfProfileResult(false, ErrorCode: "not_found", ErrorMessage: "Client account not found.");

        var validation = ValidateProfileFields(request);
        if (validation is not null)
            return new ClientSelfProfileResult(
                false,
                ErrorCode: "validation_error",
                ErrorMessage: FirstMessage(validation),
                FieldErrors: validation);

        var fullName = request.FullName.Trim();
        if (fullName.Length < 2)
            return new ClientSelfProfileResult(false, ErrorCode: "validation_error", ErrorMessage: "Full name is required.");

        var now = DateTime.UtcNow;
        user.FullName = fullName;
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

        ApplyProfileFields(user.ClientProfile, request);
        user.ClientProfile.UpdatedAtUtc = now;

        await db.SaveChangesAsync(ct);
        return new ClientSelfProfileResult(true, MapSelf(user));
    }

    public async Task<PasswordOperationResult> ResetClientPasswordAsync(Guid clientUserId, CancellationToken ct)
    {
        var user = await db.Users
            .Include(x => x.ClientProfile)
            .FirstOrDefaultAsync(x => x.Id == clientUserId && x.Role == UserRole.Client, ct);

        if (user is null)
            return new PasswordOperationResult(false, ErrorCode: "not_found", ErrorMessage: "Client not found.");

        var temporaryPassword = GenerateTemporaryPassword();
        var now = DateTime.UtcNow;

        user.PasswordHash = passwordHasher.HashPassword(temporaryPassword);
        user.MustChangePassword = true;
        user.UpdatedAtUtc = now;
        if (user.ClientProfile is not null) user.ClientProfile.UpdatedAtUtc = now;

        // A reset ends every existing session for this client.
        await RevokeActiveRefreshTokensAsync(user.Id, "password_reset_by_coach", null, ct);
        await db.SaveChangesAsync(ct);

        return new PasswordOperationResult(true, TemporaryPassword: temporaryPassword);
    }

    private static void ApplyProfileFields(ClientProfile profile, IClientProfileFields source)
    {
        profile.PhoneNumber = NormalizeOptional(source.PhoneNumber);
        profile.DateOfBirth = source.DateOfBirth;
        profile.Gender = NormalizeOptional(source.Gender);
        profile.HeightCm = source.HeightCm;
        profile.PrimaryGoal = source.PrimaryGoal;
        profile.GoalDetails = NormalizeOptional(source.GoalDetails);
        profile.ExperienceLevel = source.ExperienceLevel;
        profile.TrainingLocation = source.TrainingLocation;
        profile.TrainingDaysPerWeek = source.TrainingDaysPerWeek;
        profile.HealthNotes = NormalizeOptional(source.HealthNotes);
        profile.WhatsAppNumber = NormalizeOptional(source.WhatsAppNumber);
        profile.EmergencyContactName = NormalizeOptional(source.EmergencyContactName);
        profile.EmergencyContactPhone = NormalizeOptional(source.EmergencyContactPhone);
    }

    private static IReadOnlyDictionary<string, string>? ValidateProfileFields(IClientProfileFields fields)
    {
        var errors = new Dictionary<string, string>(StringComparer.Ordinal);

        if (fields.HeightCm is < 100 or > 250)
            errors["heightCm"] = "Height must be between 100 and 250 cm.";
        if (fields.PrimaryGoal is not null && !Enum.IsDefined(fields.PrimaryGoal.Value))
            errors["primaryGoal"] = "Primary goal is invalid.";
        if (fields.GoalDetails is { Length: > 1000 })
            errors["goalDetails"] = "Goal details is too long.";
        if (fields.ExperienceLevel is not null && !Enum.IsDefined(fields.ExperienceLevel.Value))
            errors["experienceLevel"] = "Experience level is invalid.";
        if (fields.TrainingLocation is not null && !Enum.IsDefined(fields.TrainingLocation.Value))
            errors["trainingLocation"] = "Training location is invalid.";
        if (fields.TrainingDaysPerWeek is < 1 or > 7)
            errors["trainingDaysPerWeek"] = "Training days per week must be between 1 and 7.";
        if (fields.HealthNotes is { Length: > 2000 })
            errors["healthNotes"] = "Health notes is too long.";
        if (fields.PhoneNumber is { Length: > 30 })
            errors["phoneNumber"] = "Phone number is too long.";
        if (fields.WhatsAppNumber is { Length: > 30 })
            errors["whatsappNumber"] = "WhatsApp number is too long.";
        if (fields.EmergencyContactName is { Length: > 200 })
            errors["emergencyContactName"] = "Emergency contact name is too long.";
        if (fields.EmergencyContactPhone is { Length: > 30 })
            errors["emergencyContactPhone"] = "Emergency contact phone is too long.";

        return errors.Count == 0 ? null : errors;
    }

    private async Task RevokeActiveRefreshTokensAsync(
        Guid userId,
        string reason,
        string? tokenHashToKeep,
        CancellationToken ct)
    {
        var now = DateTime.UtcNow;
        var active = await db.RefreshTokens
            .Where(x => x.UserId == userId && x.RevokedAtUtc == null && x.ExpiresAtUtc > now)
            .ToListAsync(ct);

        foreach (var token in active)
        {
            if (tokenHashToKeep is not null && string.Equals(token.TokenHash, tokenHashToKeep, StringComparison.Ordinal))
                continue;
            token.RevokedAtUtc = now;
            token.RevocationReason = reason;
        }
    }

    private static string GenerateTemporaryPassword()
    {
        var chars = new StringBuilder(16);
        chars.Append(Pick(PasswordUpper));
        chars.Append(Pick(PasswordLower));
        chars.Append(Pick(PasswordDigits));
        chars.Append(Pick(PasswordSymbols));
        for (var i = chars.Length; i < 16; i++)
            chars.Append(Pick(PasswordAll));
        return Shuffle(chars.ToString());
    }

    private static char Pick(string source) => source[RandomNumberGenerator.GetInt32(source.Length)];

    private static string Shuffle(string value)
    {
        var chars = value.ToCharArray();
        for (var i = chars.Length - 1; i > 0; i--)
        {
            var j = RandomNumberGenerator.GetInt32(i + 1);
            (chars[i], chars[j]) = (chars[j], chars[i]);
        }
        return new string(chars);
    }

    private static string NormalizeEmail(string email) => email.Trim().ToUpperInvariant();

    private static string? NormalizeOptional(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        var trimmed = value.Trim();
        return trimmed.Length == 0 ? null : trimmed;
    }

    private static ClientOperationResult Fail(string code, string message) => new(false, ErrorCode: code, ErrorMessage: message);

    private static ClientOperationResult SelfFail(IReadOnlyDictionary<string, string> errors) =>
        new(false, ErrorCode: "validation_error", ErrorMessage: FirstMessage(errors), FieldErrors: errors);

    private static string FirstMessage(IReadOnlyDictionary<string, string> errors) =>
        errors.Values.FirstOrDefault() ?? "Invalid request.";

    private static ClientProfileDto MapCoach(User user) =>
        new(
            user.Id,
            user.FullName,
            user.Email,
            user.ClientProfile?.PhoneNumber,
            user.ClientProfile?.DateOfBirth,
            user.ClientProfile?.Gender,
            user.ClientProfile?.CoachNotes,
            user.ClientProfile?.HeightCm,
            user.ClientProfile?.PrimaryGoal,
            user.ClientProfile?.GoalDetails,
            user.ClientProfile?.ExperienceLevel,
            user.ClientProfile?.TrainingLocation,
            user.ClientProfile?.TrainingDaysPerWeek,
            user.ClientProfile?.HealthNotes,
            user.ClientProfile?.WhatsAppNumber,
            user.ClientProfile?.EmergencyContactName,
            user.ClientProfile?.EmergencyContactPhone,
            user.IsActive,
            user.CreatedAtUtc,
            user.UpdatedAtUtc);

    private static ClientSelfProfileDto MapSelf(User user) =>
        new(
            user.Id,
            user.FullName,
            user.Email,
            user.ClientProfile?.PhoneNumber,
            user.ClientProfile?.DateOfBirth,
            user.ClientProfile?.Gender,
            user.ClientProfile?.HeightCm,
            user.ClientProfile?.PrimaryGoal,
            user.ClientProfile?.GoalDetails,
            user.ClientProfile?.ExperienceLevel,
            user.ClientProfile?.TrainingLocation,
            user.ClientProfile?.TrainingDaysPerWeek,
            user.ClientProfile?.HealthNotes,
            user.ClientProfile?.WhatsAppNumber,
            user.ClientProfile?.EmergencyContactName,
            user.ClientProfile?.EmergencyContactPhone,
            user.IsActive,
            user.CreatedAtUtc,
            user.UpdatedAtUtc);
}
