using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Application.DTOs.Workouts;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Data;

namespace ShihabShaaban.Infrastructure.Services;

public sealed class WorkoutService(AppDbContext db, IEgyptClock clock) : IWorkoutService
{
    private const int MaxBulkExerciseNames = 100;
    private const int MaxPageSize = 100;

    public async Task<PagedExercisesResult> GetExercisesAsync(ExerciseListQuery query, CancellationToken ct)
    {
        var page = Math.Max(1, query.Page);
        var pageSize = Math.Clamp(query.PageSize <= 0 ? 20 : query.PageSize, 1, MaxPageSize);
        var q = db.Exercises.AsNoTracking().AsQueryable();
        if (!query.IncludeArchived) q = q.Where(x => x.IsActive);
        if (query.MuscleGroup.HasValue) q = q.Where(x => x.MuscleGroup == query.MuscleGroup.Value);
        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var search = query.Search.Trim().ToLower();
            q = q.Where(x => x.Name.ToLower().Contains(search) || (x.Equipment != null && x.Equipment.ToLower().Contains(search)));
        }
        var total = await q.CountAsync(ct);
        var items = await q.OrderBy(x => x.Name).Skip((page - 1) * pageSize).Take(pageSize)
            .Select(x => ToDto(x)).ToListAsync(ct);
        return new PagedExercisesResult(items, page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize));
    }

    public async Task<WorkoutOperationResult<ExerciseDto>> CreateExerciseAsync(CreateExerciseRequest request, CancellationToken ct)
    {
        var errors = ValidateExercise(request.Name, request.VideoUrl);
        if (errors.Count > 0) return ValidationError<ExerciseDto>(errors);
        var name = request.Name.Trim();
        if (await ActiveNameExistsAsync(name, null, ct))
            return ValidationError<ExerciseDto>(new Dictionary<string, string> { ["name"] = "An active exercise with this name already exists." });
        var now = clock.UtcNow;
        var entity = new Exercise
        {
            Id = Guid.NewGuid(),
            Name = name,
            MuscleGroup = request.MuscleGroup,
            Equipment = NullIfWhiteSpace(request.Equipment),
            Instructions = NullIfWhiteSpace(request.Instructions),
            VideoUrl = NormalizeVideoUrl(request.VideoUrl),
            IsActive = true,
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };
        db.Exercises.Add(entity);
        await db.SaveChangesAsync(ct);
        return Ok(ToDto(entity));
    }

    public async Task<WorkoutOperationResult<ExerciseDto>> UpdateExerciseAsync(Guid id, UpdateExerciseRequest request, CancellationToken ct)
    {
        var entity = await db.Exercises.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound<ExerciseDto>("Exercise not found.");
        var errors = ValidateExercise(request.Name, request.VideoUrl);
        if (errors.Count > 0) return ValidationError<ExerciseDto>(errors);
        var name = request.Name.Trim();
        if (await ActiveNameExistsAsync(name, id, ct))
            return ValidationError<ExerciseDto>(new Dictionary<string, string> { ["name"] = "An active exercise with this name already exists." });
        entity.Name = name;
        entity.MuscleGroup = request.MuscleGroup;
        entity.Equipment = NullIfWhiteSpace(request.Equipment);
        entity.Instructions = NullIfWhiteSpace(request.Instructions);
        entity.VideoUrl = NormalizeVideoUrl(request.VideoUrl);
        entity.UpdatedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
        return Ok(ToDto(entity));
    }

    public async Task<WorkoutOperationResult<ExerciseDto>> SetExerciseActiveAsync(Guid id, bool isActive, CancellationToken ct)
    {
        var entity = await db.Exercises.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound<ExerciseDto>("Exercise not found.");
        if (isActive && await ActiveNameExistsAsync(entity.Name, id, ct))
            return ValidationError<ExerciseDto>(new Dictionary<string, string> { ["name"] = "Another active exercise already uses this name." });
        entity.IsActive = isActive;
        entity.UpdatedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
        return Ok(ToDto(entity));
    }

    public async Task<WorkoutOperationResult<BulkCreateExercisesResultDto>> BulkCreateExercisesAsync(BulkCreateExercisesRequest request, CancellationToken ct)
    {
        var submitted = (request.Names ?? []).ToList();
        var nonEmpty = submitted
            .Select(x => (x ?? string.Empty).Trim())
            .Where(x => !string.IsNullOrWhiteSpace(x))
            .ToList();
        if (nonEmpty.Count == 0)
            return ValidationError<BulkCreateExercisesResultDto>(new Dictionary<string, string> { ["names"] = "Add at least one exercise name." });

        // enforce max on submitted non-empty names (duplicates count toward the cap)
        if (nonEmpty.Count > MaxBulkExerciseNames)
            return ValidationError<BulkCreateExercisesResultDto>(new Dictionary<string, string> { ["names"] = $"Maximum {MaxBulkExerciseNames} names per call." });

        var existing = await db.Exercises.Where(x => x.IsActive).Select(x => x.Name).ToListAsync(ct);
        var existingSet = new HashSet<string>(existing, StringComparer.OrdinalIgnoreCase);
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var created = new List<string>();
        var skipped = new List<string>();
        var now = clock.UtcNow;
        foreach (var raw in submitted)
        {
            var name = (raw ?? string.Empty).Trim();
            if (string.IsNullOrWhiteSpace(name)) { skipped.Add(raw ?? string.Empty); continue; }
            if (name.Length > 200) { skipped.Add(name); continue; }
            if (!seen.Add(name)) { skipped.Add(name); continue; } // duplicate in payload
            if (!existingSet.Add(name)) { skipped.Add(name); continue; } // duplicate of existing active
            db.Exercises.Add(new Exercise
            {
                Id = Guid.NewGuid(),
                Name = name,
                MuscleGroup = request.DefaultMuscleGroup,
                IsActive = true,
                CreatedAtUtc = now,
                UpdatedAtUtc = now
            });
            created.Add(name);
        }
        if (created.Count > 0) await db.SaveChangesAsync(ct);
        return Ok(new BulkCreateExercisesResultDto(created.Count, skipped.Count, created, skipped));
    }

    public async Task<PagedWorkoutTemplatesResult> GetTemplatesAsync(string? search, bool includeArchived, int page, int pageSize, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize <= 0 ? 20 : pageSize, 1, MaxPageSize);
        var q = db.WorkoutTemplates.AsNoTracking().AsQueryable();
        if (!includeArchived) q = q.Where(x => x.IsActive);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            q = q.Where(x => x.Name.ToLower().Contains(s));
        }
        var total = await q.CountAsync(ct);
        var items = await q.OrderByDescending(x => x.UpdatedAtUtc)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(x => new WorkoutTemplateListItemDto(
                x.Id, x.Name, x.Description, x.IsActive,
                x.Days.Count,
                x.Days.SelectMany(d => d.Exercises).Count(),
                x.CreatedAtUtc, x.UpdatedAtUtc))
            .ToListAsync(ct);
        return new PagedWorkoutTemplatesResult(items, page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize));
    }

    public async Task<WorkoutOperationResult<WorkoutTemplateDto>> GetTemplateAsync(Guid id, CancellationToken ct)
    {
        var entity = await LoadTemplateAsync(id, ct);
        if (entity is null) return NotFound<WorkoutTemplateDto>("Template not found.");
        return Ok(ToDto(entity));
    }

    public async Task<WorkoutOperationResult<WorkoutTemplateDto>> CreateTemplateAsync(CreateWorkoutTemplateRequest request, CancellationToken ct)
    {
        var errors = ValidateTemplate(request.Name, request.Days);
        if (errors.Count > 0) return ValidationError<WorkoutTemplateDto>(errors);
        var now = clock.UtcNow;
        var entity = new WorkoutTemplate
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            Description = NullIfWhiteSpace(request.Description),
            IsActive = true,
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };
        await ApplyTemplateDaysAsync(entity, request.Days, ct);
        db.WorkoutTemplates.Add(entity);
        await db.SaveChangesAsync(ct);
        return Ok(ToDto(entity));
    }

    public async Task<WorkoutOperationResult<WorkoutTemplateDto>> UpdateTemplateAsync(Guid id, UpdateWorkoutTemplateRequest request, CancellationToken ct)
    {
        var entity = await LoadTemplateAsync(id, ct);
        if (entity is null) return NotFound<WorkoutTemplateDto>("Template not found.");
        var errors = ValidateTemplate(request.Name, request.Days);
        if (errors.Count > 0) return ValidationError<WorkoutTemplateDto>(errors);

        await using var tx = await db.Database.BeginTransactionAsync(ct);
        entity.Name = request.Name.Trim();
        entity.Description = NullIfWhiteSpace(request.Description);
        entity.UpdatedAtUtc = clock.UtcNow;

        // Template children have no history references; safe to replace.
        // Replace by mutating existing tracked graph to stay compatible with InMemory + SQL providers.
        var exerciseMap = await LoadExercisesByIdsAsync(request.Days.SelectMany(d => d.Exercises).Select(e => e.ExerciseId), ct);
        var existingDays = entity.Days.ToList();
        var existingExercises = existingDays.SelectMany(d => d.Exercises).ToList();
        var usedDayIds = new HashSet<Guid>();
        var usedExerciseIds = new HashSet<Guid>();

        foreach (var (dayReq, i) in request.Days.OrderBy(x => x.Order).Select((d, i) => (d, i)))
        {
            var day = dayReq.Id.HasValue ? existingDays.FirstOrDefault(d => d.Id == dayReq.Id.Value) : null;
            if (day is null)
            {
                day = new WorkoutTemplateDay { Id = Guid.NewGuid(), TemplateId = entity.Id };
                db.WorkoutTemplateDays.Add(day);
                entity.Days.Add(day);
            }
            usedDayIds.Add(day.Id);
            day.Order = i;
            day.Name = dayReq.Name.Trim();
            day.Notes = NullIfWhiteSpace(dayReq.Notes);

            foreach (var (exReq, j) in dayReq.Exercises.OrderBy(x => x.Order).Select((e, j) => (e, j)))
            {
                var ex = exReq.Id.HasValue ? existingExercises.FirstOrDefault(e => e.Id == exReq.Id.Value && e.DayId == day.Id) : null;
                var exEntity = exReq.ExerciseId.HasValue && exerciseMap.TryGetValue(exReq.ExerciseId.Value, out var found) ? found : null;
                if (ex is null)
                {
                    ex = new WorkoutTemplateDayExercise
                    {
                        Id = Guid.NewGuid(),
                        DayId = day.Id,
                        Order = j,
                        ExerciseId = exEntity?.Id ?? exReq.ExerciseId,
                        ExerciseName = exEntity?.Name ?? exReq.ExerciseName?.Trim() ?? string.Empty,
                        Sets = exReq.Sets,
                        RepsMin = exReq.RepsMin,
                        RepsMax = exReq.RepsMax,
                        DurationSeconds = exReq.DurationSeconds,
                        RestSeconds = exReq.RestSeconds,
                        TargetRpe = exReq.TargetRpe,
                        Tempo = NullIfWhiteSpace(exReq.Tempo),
                        SupersetGroup = NullIfWhiteSpace(exReq.SupersetGroup),
                        Notes = NullIfWhiteSpace(exReq.Notes)
                    };
                    db.WorkoutTemplateDayExercises.Add(ex);
                    day.Exercises.Add(ex);
                }
                else
                {
                    ex.Order = j;
                    ex.ExerciseId = exEntity?.Id ?? exReq.ExerciseId;
                    ex.ExerciseName = exEntity?.Name ?? exReq.ExerciseName?.Trim() ?? string.Empty;
                    ex.Sets = exReq.Sets;
                    ex.RepsMin = exReq.RepsMin;
                    ex.RepsMax = exReq.RepsMax;
                    ex.DurationSeconds = exReq.DurationSeconds;
                    ex.RestSeconds = exReq.RestSeconds;
                    ex.TargetRpe = exReq.TargetRpe;
                    ex.Tempo = NullIfWhiteSpace(exReq.Tempo);
                    ex.SupersetGroup = NullIfWhiteSpace(exReq.SupersetGroup);
                    ex.Notes = NullIfWhiteSpace(exReq.Notes);
                }
                usedExerciseIds.Add(ex.Id);
            }
        }

        var removedExercises = existingExercises.Where(e => !usedExerciseIds.Contains(e.Id)).ToList();
        if (removedExercises.Count > 0) db.WorkoutTemplateDayExercises.RemoveRange(removedExercises);
        var removedDays = existingDays.Where(d => !usedDayIds.Contains(d.Id)).ToList();
        if (removedDays.Count > 0)
        {
            // children already removed above
            foreach (var d in removedDays) d.Exercises.Clear();
            db.WorkoutTemplateDays.RemoveRange(removedDays);
        }

        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return Ok(ToDto(await LoadTemplateAsync(entity.Id, ct) ?? entity));
    }

    public async Task<WorkoutOperationResult<WorkoutTemplateDto>> SetTemplateActiveAsync(Guid id, bool isActive, CancellationToken ct)
    {
        var entity = await db.WorkoutTemplates.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null) return NotFound<WorkoutTemplateDto>("Template not found.");
        entity.IsActive = isActive;
        entity.UpdatedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
        return await GetTemplateAsync(id, ct);
    }

    public async Task<WorkoutOperationResult<WorkoutTemplateDto>> DuplicateTemplateAsync(Guid id, CancellationToken ct)
    {
        var source = await LoadTemplateAsync(id, ct);
        if (source is null) return NotFound<WorkoutTemplateDto>("Template not found.");
        var now = clock.UtcNow;
        var copy = new WorkoutTemplate
        {
            Id = Guid.NewGuid(),
            Name = $"{source.Name} (Copy)",
            Description = source.Description,
            IsActive = true,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
            Days = source.Days.OrderBy(d => d.Order).Select(d => new WorkoutTemplateDay
            {
                Id = Guid.NewGuid(),
                Order = d.Order,
                Name = d.Name,
                Notes = d.Notes,
                Exercises = d.Exercises.OrderBy(e => e.Order).Select(e => new WorkoutTemplateDayExercise
                {
                    Id = Guid.NewGuid(),
                    Order = e.Order,
                    ExerciseId = e.ExerciseId,
                    ExerciseName = e.ExerciseName,
                    Sets = e.Sets,
                    RepsMin = e.RepsMin,
                    RepsMax = e.RepsMax,
                    DurationSeconds = e.DurationSeconds,
                    RestSeconds = e.RestSeconds,
                    TargetRpe = e.TargetRpe,
                    Tempo = e.Tempo,
                    SupersetGroup = e.SupersetGroup,
                    Notes = e.Notes
                }).ToList()
            }).ToList()
        };
        db.WorkoutTemplates.Add(copy);
        await db.SaveChangesAsync(ct);
        return Ok(ToDto(copy));
    }

    public async Task<PagedClientWorkoutPlansResult> GetClientPlansAsync(Guid clientUserId, int page, int pageSize, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize <= 0 ? 20 : pageSize, 1, MaxPageSize);
        var q = db.ClientWorkoutPlans.AsNoTracking().Where(x => x.ClientUserId == clientUserId);
        var total = await q.CountAsync(ct);
        var items = await q.OrderByDescending(x => x.CreatedAtUtc).Skip((page - 1) * pageSize).Take(pageSize)
            .Select(x => new ClientWorkoutPlanListItemDto(x.Id, x.ClientUserId, x.ClientUser.FullName, x.ClientUser.Email, x.SourceTemplateId, x.Name, x.Status, x.StartDate, x.EndDate, x.CreatedAtUtc, x.UpdatedAtUtc))
            .ToListAsync(ct);
        return new PagedClientWorkoutPlansResult(items, page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize));
    }

    public async Task<WorkoutOperationResult<ClientWorkoutPlanDto>> GetPlanAsync(Guid id, CancellationToken ct)
    {
        var plan = await LoadPlanAsync(id, ct);
        if (plan is null) return NotFound<ClientWorkoutPlanDto>("Workout plan not found.");
        return Ok(ToDto(plan));
    }

    public async Task<WorkoutOperationResult<ClientWorkoutPlanDto>> AssignPlanToClientAsync(Guid clientUserId, AssignWorkoutPlanRequest request, CancellationToken ct)
    {
        var client = await db.Users.AsNoTracking().FirstOrDefaultAsync(x => x.Id == clientUserId && x.Role == UserRole.Client, ct);
        if (client is null) return NotFound<ClientWorkoutPlanDto>("Client not found.");
        var errors = ValidatePlan(request.Name, request.StartDate, request.EndDate, request.Days, request.TemplateId.HasValue);
        if (errors.Count > 0) return ValidationError<ClientWorkoutPlanDto>(errors);

        List<UpsertPlanDayRequest> days;
        Guid? sourceTemplateId = null;
        if (request.TemplateId.HasValue)
        {
            var template = await LoadTemplateAsync(request.TemplateId.Value, ct);
            if (template is null) return NotFound<ClientWorkoutPlanDto>("Template not found.");
            sourceTemplateId = template.Id;
            days = template.Days.OrderBy(d => d.Order).Select((d, i) => new UpsertPlanDayRequest(
                null, i, d.Name, null, d.Notes,
                d.Exercises.OrderBy(e => e.Order).Select((e, j) => new UpsertPlanExerciseRequest(null, j, e.ExerciseId, e.ExerciseName, e.Sets, e.RepsMin, e.RepsMax, e.DurationSeconds, e.RestSeconds, e.TargetRpe, e.Tempo, e.SupersetGroup, e.Notes)).ToList()
            )).ToList();
        }
        else
        {
            days = request.Days!.ToList();
        }

        var dayErrors = ValidatePlanDays(days);
        if (dayErrors.Count > 0) return ValidationError<ClientWorkoutPlanDto>(dayErrors);

        var now = clock.UtcNow;
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        if (request.Status == WorkoutPlanStatus.Active)
        {
            var activePlans = await db.ClientWorkoutPlans.Where(x => x.ClientUserId == clientUserId && x.Status == WorkoutPlanStatus.Active).ToListAsync(ct);
            foreach (var p in activePlans) { p.Status = WorkoutPlanStatus.Archived; p.UpdatedAtUtc = now; }
        }

        var plan = new ClientWorkoutPlan
        {
            Id = Guid.NewGuid(),
            ClientUserId = clientUserId,
            SourceTemplateId = sourceTemplateId,
            Name = request.Name.Trim(),
            Description = NullIfWhiteSpace(request.Description),
            CoachNotes = NullIfWhiteSpace(request.CoachNotes),
            Status = request.Status,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };
        await ApplyPlanDaysAsync(plan, days, ct);
        db.ClientWorkoutPlans.Add(plan);
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return Ok(ToDto(await LoadPlanAsync(plan.Id, ct) ?? plan));
    }

    public async Task<WorkoutOperationResult<ClientWorkoutPlanDto>> UpdatePlanAsync(Guid id, UpdateWorkoutPlanRequest request, CancellationToken ct)
    {
        var plan = await LoadPlanAsync(id, ct);
        if (plan is null) return NotFound<ClientWorkoutPlanDto>("Workout plan not found.");
        var errors = ValidatePlan(request.Name, request.StartDate, request.EndDate, request.Days, false);
        var dayErrors = ValidatePlanDays(request.Days);
        foreach (var kv in dayErrors) errors[kv.Key] = kv.Value;
        if (errors.Count > 0) return ValidationError<ClientWorkoutPlanDto>(errors);

        var now = clock.UtcNow;
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        if (request.Status == WorkoutPlanStatus.Active)
        {
            var others = await db.ClientWorkoutPlans.Where(x => x.ClientUserId == plan.ClientUserId && x.Id != plan.Id && x.Status == WorkoutPlanStatus.Active).ToListAsync(ct);
            foreach (var p in others) { p.Status = WorkoutPlanStatus.Archived; p.UpdatedAtUtc = now; }
        }

        plan.Name = request.Name.Trim();
        plan.Description = NullIfWhiteSpace(request.Description);
        plan.CoachNotes = NullIfWhiteSpace(request.CoachNotes);
        plan.StartDate = request.StartDate;
        plan.EndDate = request.EndDate;
        plan.Status = request.Status;
        plan.UpdatedAtUtc = now;

        await ReplacePlanDaysAsync(plan, request.Days, ct);
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return Ok(ToDto(await LoadPlanAsync(plan.Id, ct) ?? plan));
    }

    public async Task<WorkoutOperationResult<ClientWorkoutPlanDto>> UpdatePlanStatusAsync(Guid id, WorkoutPlanStatus status, CancellationToken ct)
    {
        var plan = await db.ClientWorkoutPlans.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (plan is null) return NotFound<ClientWorkoutPlanDto>("Workout plan not found.");
        var now = clock.UtcNow;
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        if (status == WorkoutPlanStatus.Active)
        {
            var others = await db.ClientWorkoutPlans.Where(x => x.ClientUserId == plan.ClientUserId && x.Id != plan.Id && x.Status == WorkoutPlanStatus.Active).ToListAsync(ct);
            foreach (var p in others) { p.Status = WorkoutPlanStatus.Archived; p.UpdatedAtUtc = now; }
        }
        plan.Status = status;
        plan.UpdatedAtUtc = now;
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return await GetPlanAsync(id, ct);
    }

    public async Task<WorkoutOperationResult<ClientWorkoutPlanDto>> CopyPlanToClientAsync(Guid id, Guid targetClientUserId, CancellationToken ct)
    {
        var source = await LoadPlanAsync(id, ct);
        if (source is null) return NotFound<ClientWorkoutPlanDto>("Workout plan not found.");
        var client = await db.Users.AsNoTracking().FirstOrDefaultAsync(x => x.Id == targetClientUserId && x.Role == UserRole.Client, ct);
        if (client is null) return NotFound<ClientWorkoutPlanDto>("Target client not found.");

        var now = clock.UtcNow;
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        var activePlans = await db.ClientWorkoutPlans.Where(x => x.ClientUserId == targetClientUserId && x.Status == WorkoutPlanStatus.Active).ToListAsync(ct);
        foreach (var p in activePlans) { p.Status = WorkoutPlanStatus.Archived; p.UpdatedAtUtc = now; }

        var copy = new ClientWorkoutPlan
        {
            Id = Guid.NewGuid(),
            ClientUserId = targetClientUserId,
            SourceTemplateId = source.SourceTemplateId,
            Name = source.Name,
            Description = source.Description,
            CoachNotes = source.CoachNotes,
            Status = WorkoutPlanStatus.Active,
            StartDate = clock.Today,
            EndDate = source.EndDate,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
            Days = source.Days.Where(d => !d.IsRemoved).OrderBy(d => d.Order).Select(d => new ClientWorkoutDay
            {
                Id = Guid.NewGuid(),
                Order = d.Order,
                Name = d.Name,
                Weekday = d.Weekday,
                Notes = d.Notes,
                Exercises = d.Exercises.Where(e => !e.IsRemoved).OrderBy(e => e.Order).Select(e => new ClientWorkoutDayExercise
                {
                    Id = Guid.NewGuid(),
                    Order = e.Order,
                    ExerciseId = e.ExerciseId,
                    ExerciseName = e.ExerciseName,
                    Sets = e.Sets,
                    RepsMin = e.RepsMin,
                    RepsMax = e.RepsMax,
                    DurationSeconds = e.DurationSeconds,
                    RestSeconds = e.RestSeconds,
                    TargetRpe = e.TargetRpe,
                    Tempo = e.Tempo,
                    SupersetGroup = e.SupersetGroup,
                    Notes = e.Notes
                }).ToList()
            }).ToList()
        };
        db.ClientWorkoutPlans.Add(copy);
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return Ok(ToDto(await LoadPlanAsync(copy.Id, ct) ?? copy));
    }

    public async Task<PagedWorkoutSessionsResult> GetClientSessionsForCoachAsync(Guid clientUserId, int page, int pageSize, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize <= 0 ? 20 : pageSize, 1, MaxPageSize);
        var q = db.WorkoutSessions.AsNoTracking().Where(x => x.ClientUserId == clientUserId);
        var total = await q.CountAsync(ct);
        var items = await q.OrderByDescending(x => x.SessionDate).ThenByDescending(x => x.StartedAtUtc)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(x => new WorkoutSessionDto(
                x.Id, x.ClientUserId, x.ClientUser.FullName, x.ClientUser.Email,
                x.PlanId, x.Plan.Name, x.DayId, x.Day.Name, x.SessionDate, x.Status, x.ClientNotes, x.StartedAtUtc, x.CompletedAtUtc,
                x.SetLogs.OrderBy(l => l.DayExerciseId).ThenBy(l => l.SetNumber).Select(l => ToDto(l)).ToList()))
            .ToListAsync(ct);
        return new PagedWorkoutSessionsResult(items, page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize));
    }

    public async Task<WorkoutOperationResult<ExerciseProgressDto>> GetClientExerciseProgressAsync(Guid clientUserId, string exerciseName, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(exerciseName))
            return ValidationError<ExerciseProgressDto>(new Dictionary<string, string> { ["exerciseName"] = "Exercise name is required." });
        var name = exerciseName.Trim();
        var points = await BuildProgressAsync(db.WorkoutSessions.AsNoTracking().Where(x => x.ClientUserId == clientUserId), name, ct);
        return Ok(new ExerciseProgressDto(name, points));
    }

    public async Task<CoachWorkoutSummaryDto> GetCoachSummaryAsync(CancellationToken ct)
    {
        var today = clock.Today;
        var from = today.AddDays(-6);
        var activePlans = await db.ClientWorkoutPlans.AsNoTracking().CountAsync(x => x.Status == WorkoutPlanStatus.Active, ct);
        var activeClientCount = await db.Users.AsNoTracking().CountAsync(x => x.Role == UserRole.Client && x.IsActive, ct);
        var clientsWithActivePlan = await db.ClientWorkoutPlans.AsNoTracking().Where(x => x.Status == WorkoutPlanStatus.Active).Select(x => x.ClientUserId).Distinct().CountAsync(ct);
        var sessionsLast7Days = await db.WorkoutSessions.AsNoTracking().CountAsync(x => x.Status == WorkoutSessionStatus.Completed && x.SessionDate >= from && x.SessionDate <= today, ct);
        var withoutPlan = Math.Max(0, activeClientCount - clientsWithActivePlan);
        return new CoachWorkoutSummaryDto(activePlans, withoutPlan, sessionsLast7Days);
    }

    public async Task<WorkoutOperationResult<ClientWorkoutPlanViewDto?>> GetMyActivePlanAsync(Guid clientUserId, CancellationToken ct)
    {
        var plan = await db.ClientWorkoutPlans.AsNoTracking()
            .Include(x => x.Days).ThenInclude(d => d.Exercises)
            .FirstOrDefaultAsync(x => x.ClientUserId == clientUserId && x.Status == WorkoutPlanStatus.Active, ct);
        if (plan is null) return Ok<ClientWorkoutPlanViewDto?>(null);
        var exerciseIds = plan.Days.Where(d => !d.IsRemoved).SelectMany(d => d.Exercises).Where(e => !e.IsRemoved && e.ExerciseId.HasValue).Select(e => e.ExerciseId!.Value).Distinct().ToList();
        var exerciseMap = await db.Exercises.AsNoTracking().Where(x => exerciseIds.Contains(x.Id))
            .ToDictionaryAsync(x => x.Id, x => x, ct);
        return Ok<ClientWorkoutPlanViewDto?>(ToClientView(plan, exerciseMap));
    }

    public async Task<WorkoutOperationResult<ClientTodayWorkoutDto>> GetMyTodayWorkoutAsync(Guid clientUserId, CancellationToken ct)
    {
        var today = clock.Today;
        var weekday = ToWeekday(today.DayOfWeek);
        var plan = await db.ClientWorkoutPlans.AsNoTracking()
            .Include(x => x.Days).ThenInclude(d => d.Exercises)
            .FirstOrDefaultAsync(x => x.ClientUserId == clientUserId && x.Status == WorkoutPlanStatus.Active, ct);
        if (plan is null)
            return Ok(new ClientTodayWorkoutDto(today, weekday, false, null, null, null, []));

        var exerciseIds = plan.Days.Where(d => !d.IsRemoved).SelectMany(d => d.Exercises).Where(e => !e.IsRemoved && e.ExerciseId.HasValue).Select(e => e.ExerciseId!.Value).Distinct().ToList();
        var exerciseMap = await db.Exercises.AsNoTracking().Where(x => exerciseIds.Contains(x.Id)).ToDictionaryAsync(x => x.Id, x => x, ct);
        var planDto = ToClientView(plan, exerciseMap);
        var day = plan.Days.Where(d => !d.IsRemoved).OrderBy(d => d.Order).FirstOrDefault(d => d.Weekday == weekday);
        var dayDto = day is null ? null : planDto.Days.FirstOrDefault(d => d.Id == day.Id);
        ClientWorkoutSessionDto? sessionDto = null;
        if (day is not null)
        {
            var session = await db.WorkoutSessions.AsNoTracking().Include(x => x.SetLogs)
                .FirstOrDefaultAsync(x => x.ClientUserId == clientUserId && x.DayId == day.Id && x.SessionDate == today, ct);
            if (session is not null) sessionDto = ToClientSessionDto(session, plan.Name, day.Name);
        }
        var activeDayExerciseIds = plan.Days.Where(d => !d.IsRemoved).SelectMany(d => d.Exercises)
            .Where(e => !e.IsRemoved).Select(e => e.Id).ToHashSet();
        var lastSetValues = activeDayExerciseIds.Count == 0
            ? []
            : await BuildLastSetValuesAsync(clientUserId, activeDayExerciseIds, ct);
        return Ok(new ClientTodayWorkoutDto(today, weekday, true, planDto, dayDto, sessionDto, lastSetValues));
    }

    public async Task<WorkoutOperationResult<ClientWorkoutSessionDto>> StartMySessionAsync(Guid clientUserId, StartWorkoutSessionRequest request, CancellationToken ct)
    {
        var today = clock.Today;
        var sessionDate = request.SessionDate ?? today;
        if (sessionDate > today)
            return ValidationError<ClientWorkoutSessionDto>(new Dictionary<string, string> { ["sessionDate"] = "Session date cannot be in the future." });
        if (sessionDate < today.AddDays(-14))
            return ValidationError<ClientWorkoutSessionDto>(new Dictionary<string, string> { ["sessionDate"] = "Session date cannot be older than 14 days." });

        var day = await db.ClientWorkoutDays.Include(x => x.Plan).FirstOrDefaultAsync(x => x.Id == request.DayId, ct);
        if (day is null || day.IsRemoved || day.Plan.ClientUserId != clientUserId)
            return NotFound<ClientWorkoutSessionDto>("Workout day not found.");
        if (day.Plan.Status != WorkoutPlanStatus.Active)
            return ValidationError<ClientWorkoutSessionDto>(new Dictionary<string, string> { ["dayId"] = "You can only log sessions for an active plan." });

        var existing = await db.WorkoutSessions.Include(x => x.SetLogs).FirstOrDefaultAsync(x => x.ClientUserId == clientUserId && x.DayId == day.Id && x.SessionDate == sessionDate, ct);
        if (existing is not null) return Ok(ToClientSessionDto(existing, day.Plan.Name, day.Name));

        var now = clock.UtcNow;
        var session = new WorkoutSession
        {
            Id = Guid.NewGuid(),
            ClientUserId = clientUserId,
            PlanId = day.PlanId,
            DayId = day.Id,
            SessionDate = sessionDate,
            Status = WorkoutSessionStatus.InProgress,
            StartedAtUtc = now
        };
        db.WorkoutSessions.Add(session);
        await db.SaveChangesAsync(ct);
        return Ok(ToClientSessionDto(session, day.Plan.Name, day.Name));
    }

    public async Task<WorkoutOperationResult<ClientWorkoutSessionDto>> UpsertMySessionSetsAsync(Guid clientUserId, Guid sessionId, UpsertWorkoutSetLogsRequest request, CancellationToken ct)
    {
        var session = await db.WorkoutSessions.Include(x => x.SetLogs).Include(x => x.Day).ThenInclude(d => d.Exercises).Include(x => x.Plan)
            .FirstOrDefaultAsync(x => x.Id == sessionId, ct);
        if (session is null || session.ClientUserId != clientUserId)
            return NotFound<ClientWorkoutSessionDto>("Session not found.");
        if (session.Day.IsRemoved)
            return ValidationError<ClientWorkoutSessionDto>(new Dictionary<string, string> { ["sessionId"] = "This workout day is no longer active." });
        if (session.Plan.Status != WorkoutPlanStatus.Active)
            return ValidationError<ClientWorkoutSessionDto>(new Dictionary<string, string> { ["sessionId"] = "You can only log sessions for an active plan." });
        if (session.Status == WorkoutSessionStatus.Completed && session.SessionDate != clock.Today)
            return ValidationError<ClientWorkoutSessionDto>(new Dictionary<string, string> { ["sessionId"] = "Completed sessions can only be edited on the same Egypt day." });

        var validExerciseIds = session.Day.Exercises.Where(x => !x.IsRemoved).Select(x => x.Id).ToHashSet();
        var errors = new Dictionary<string, string>();
        foreach (var item in request.SetLogs)
        {
            if (!validExerciseIds.Contains(item.DayExerciseId))
                return ValidationError<ClientWorkoutSessionDto>(new Dictionary<string, string> { ["setLogs"] = "One or more exercises do not belong to this session day." });
            if (item.Reps is null && item.WeightKg is null && item.DurationSeconds is null && item.Rpe is null)
                errors[$"setLogs.{item.DayExerciseId}.{item.SetNumber}"] = "Log at least one value.";
        }
        if (errors.Count > 0) return ValidationError<ClientWorkoutSessionDto>(errors);

        var now = clock.UtcNow;
        foreach (var item in request.SetLogs)
        {
            var existing = session.SetLogs.FirstOrDefault(x => x.DayExerciseId == item.DayExerciseId && x.SetNumber == item.SetNumber);
            if (existing is null)
            {
                existing = new WorkoutSetLog
                {
                    Id = Guid.NewGuid(),
                    SessionId = session.Id,
                    DayExerciseId = item.DayExerciseId,
                    SetNumber = item.SetNumber,
                    CreatedAtUtc = now
                };
                db.WorkoutSetLogs.Add(existing);
                session.SetLogs.Add(existing);
            }
            existing.Reps = item.Reps;
            existing.WeightKg = item.WeightKg;
            existing.DurationSeconds = item.DurationSeconds;
            existing.Rpe = item.Rpe;
            existing.UpdatedAtUtc = now;
        }
        await db.SaveChangesAsync(ct);
        return Ok(ToClientSessionDto(session, session.Plan.Name, session.Day.Name));
    }

    public async Task<WorkoutOperationResult<ClientWorkoutSessionDto>> CompleteMySessionAsync(Guid clientUserId, Guid sessionId, CompleteWorkoutSessionRequest request, CancellationToken ct)
    {
        var session = await db.WorkoutSessions.Include(x => x.SetLogs).Include(x => x.Day).Include(x => x.Plan).FirstOrDefaultAsync(x => x.Id == sessionId, ct);
        if (session is null || session.ClientUserId != clientUserId) return NotFound<ClientWorkoutSessionDto>("Session not found.");
        if (session.Plan.Status != WorkoutPlanStatus.Active)
            return ValidationError<ClientWorkoutSessionDto>(new Dictionary<string, string> { ["sessionId"] = "You can only complete sessions for an active plan." });
        if (session.Status == WorkoutSessionStatus.Completed && session.SessionDate != clock.Today)
            return ValidationError<ClientWorkoutSessionDto>(new Dictionary<string, string> { ["sessionId"] = "Completed sessions can only be edited on the same Egypt day." });
        session.Status = WorkoutSessionStatus.Completed;
        session.ClientNotes = NullIfWhiteSpace(request.ClientNotes);
        session.CompletedAtUtc ??= clock.UtcNow;
        await db.SaveChangesAsync(ct);
        return Ok(ToClientSessionDto(session, session.Plan.Name, session.Day.Name));
    }

    public async Task<WorkoutOperationResult<object>> DeleteMySetLogAsync(Guid clientUserId, Guid sessionId, Guid setLogId, CancellationToken ct)
    {
        var session = await db.WorkoutSessions.Include(x => x.SetLogs).Include(x => x.Plan).FirstOrDefaultAsync(x => x.Id == sessionId, ct);
        if (session is null || session.ClientUserId != clientUserId) return NotFound<object>("Session not found.");
        if (session.Plan.Status != WorkoutPlanStatus.Active)
            return ValidationError<object>(new Dictionary<string, string> { ["sessionId"] = "You can only edit sessions for an active plan." });
        if (session.Status == WorkoutSessionStatus.Completed && session.SessionDate != clock.Today)
            return ValidationError<object>(new Dictionary<string, string> { ["sessionId"] = "Completed sessions can only be edited on the same Egypt day." });
        var log = session.SetLogs.FirstOrDefault(x => x.Id == setLogId);
        if (log is null) return NotFound<object>("Set log not found.");
        db.WorkoutSetLogs.Remove(log);
        await db.SaveChangesAsync(ct);
        return Ok<object>(new { deleted = true });
    }

    public async Task<PagedClientWorkoutSessionsResult> GetMyHistoryAsync(Guid clientUserId, int page, int pageSize, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize <= 0 ? 20 : pageSize, 1, MaxPageSize);
        var q = db.WorkoutSessions.AsNoTracking().Where(x => x.ClientUserId == clientUserId);
        var total = await q.CountAsync(ct);
        var items = await q.OrderByDescending(x => x.SessionDate).ThenByDescending(x => x.StartedAtUtc)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(x => new ClientWorkoutSessionDto(x.Id, x.PlanId, x.DayId, x.Day.Name, x.SessionDate, x.Status, x.ClientNotes, x.StartedAtUtc, x.CompletedAtUtc,
                x.SetLogs.OrderBy(l => l.DayExerciseId).ThenBy(l => l.SetNumber).Select(l => ToDto(l)).ToList()))
            .ToListAsync(ct);
        return new PagedClientWorkoutSessionsResult(items, page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize));
    }

    public async Task<WorkoutOperationResult<ExerciseProgressDto>> GetMyExerciseProgressAsync(Guid clientUserId, string exerciseName, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(exerciseName))
            return ValidationError<ExerciseProgressDto>(new Dictionary<string, string> { ["exerciseName"] = "Exercise name is required." });
        var name = exerciseName.Trim();
        var points = await BuildProgressAsync(db.WorkoutSessions.AsNoTracking().Where(x => x.ClientUserId == clientUserId), name, ct);
        return Ok(new ExerciseProgressDto(name, points));
    }

    private static ExerciseDto ToDto(Exercise x) => new(x.Id, x.Name, x.MuscleGroup, x.Equipment, x.Instructions, x.VideoUrl, x.IsActive, x.CreatedAtUtc, x.UpdatedAtUtc);
    private static WorkoutSetLogDto ToDto(WorkoutSetLog x) => new(x.Id, x.SessionId, x.DayExerciseId, x.SetNumber, x.Reps, x.WeightKg, x.DurationSeconds, x.Rpe, x.CreatedAtUtc, x.UpdatedAtUtc);

    private static WorkoutTemplateDto ToDto(WorkoutTemplate x) => new(
        x.Id, x.Name, x.Description, x.IsActive, x.CreatedAtUtc, x.UpdatedAtUtc,
        x.Days.OrderBy(d => d.Order).Select(d => new TemplateDayDto(
            d.Id, d.Order, d.Name, d.Notes,
            d.Exercises.OrderBy(e => e.Order).Select(e => new TemplateExerciseDto(e.Id, e.Order, e.ExerciseId, e.ExerciseName, e.Sets, e.RepsMin, e.RepsMax, e.DurationSeconds, e.RestSeconds, e.TargetRpe, e.Tempo, e.SupersetGroup, e.Notes)).ToList()
        )).ToList());

    private static ClientWorkoutPlanDto ToDto(ClientWorkoutPlan x) => new(
        x.Id, x.ClientUserId, x.ClientUser?.FullName ?? string.Empty, x.ClientUser?.Email ?? string.Empty,
        x.SourceTemplateId, x.Name, x.Description, x.CoachNotes, x.Status, x.StartDate, x.EndDate, x.CreatedAtUtc, x.UpdatedAtUtc,
        x.Days.Where(d => !d.IsRemoved).OrderBy(d => d.Order).Select(d => new PlanDayDto(
            d.Id, d.Order, d.Name, d.Weekday, d.Notes,
            d.Exercises.Where(e => !e.IsRemoved).OrderBy(e => e.Order).Select(e => new PlanExerciseDto(e.Id, e.Order, e.ExerciseId, e.ExerciseName, e.Sets, e.RepsMin, e.RepsMax, e.DurationSeconds, e.RestSeconds, e.TargetRpe, e.Tempo, e.SupersetGroup, e.Notes, e.Exercise?.VideoUrl, e.Exercise?.Instructions, e.Exercise?.MuscleGroup)).ToList()
        )).ToList());

    private static ClientWorkoutPlanViewDto ToClientView(ClientWorkoutPlan x, IReadOnlyDictionary<Guid, Exercise> exerciseMap) => new(
        x.Id, x.Name, x.Description, x.Status, x.StartDate, x.EndDate, x.UpdatedAtUtc,
        x.Days.Where(d => !d.IsRemoved).OrderBy(d => d.Order).Select(d => new PlanDayDto(
            d.Id, d.Order, d.Name, d.Weekday, d.Notes,
            d.Exercises.Where(e => !e.IsRemoved).OrderBy(e => e.Order).Select(e =>
            {
                exerciseMap.TryGetValue(e.ExerciseId ?? Guid.Empty, out var ex);
                return new PlanExerciseDto(e.Id, e.Order, e.ExerciseId, e.ExerciseName, e.Sets, e.RepsMin, e.RepsMax, e.DurationSeconds, e.RestSeconds, e.TargetRpe, e.Tempo, e.SupersetGroup, e.Notes, ex?.VideoUrl, ex?.Instructions, ex?.MuscleGroup);
            }).ToList()
        )).ToList());

    private static ClientWorkoutSessionDto ToClientSessionDto(WorkoutSession s, string planName, string dayName) => new(
        s.Id, s.PlanId, s.DayId, dayName, s.SessionDate, s.Status, s.ClientNotes, s.StartedAtUtc, s.CompletedAtUtc,
        s.SetLogs.OrderBy(l => l.DayExerciseId).ThenBy(l => l.SetNumber).Select(ToDto).ToList());

    private async Task<IReadOnlyList<ClientLastSetValueDto>> BuildLastSetValuesAsync(
        Guid clientUserId, IReadOnlySet<Guid> dayExerciseIds, CancellationToken ct)
    {
        var logs = await db.WorkoutSetLogs.AsNoTracking()
            .Where(l => dayExerciseIds.Contains(l.DayExerciseId) && l.Session.ClientUserId == clientUserId)
            .Select(l => new
            {
                l.DayExerciseId,
                l.SetNumber,
                l.WeightKg,
                l.Reps,
                l.DurationSeconds,
                l.Rpe,
                l.Session.SessionDate,
                l.Session.StartedAtUtc,
            })
            .ToListAsync(ct);

        return logs
            .GroupBy(l => l.DayExerciseId)
            .Select(g => g.OrderByDescending(l => l.SessionDate)
                .ThenByDescending(l => l.StartedAtUtc)
                .ThenByDescending(l => l.SetNumber)
                .First())
            .Where(l => l.WeightKg.HasValue || l.Reps.HasValue || l.DurationSeconds.HasValue || l.Rpe.HasValue)
            .Select(l => new ClientLastSetValueDto(l.DayExerciseId, l.WeightKg, l.Reps, l.DurationSeconds, l.Rpe))
            .ToList();
    }

    private async Task<WorkoutTemplate?> LoadTemplateAsync(Guid id, CancellationToken ct) =>
        await db.WorkoutTemplates.Include(x => x.Days).ThenInclude(d => d.Exercises).FirstOrDefaultAsync(x => x.Id == id, ct);

    private async Task<ClientWorkoutPlan?> LoadPlanAsync(Guid id, CancellationToken ct) =>
        await db.ClientWorkoutPlans.Include(x => x.ClientUser).Include(x => x.Days).ThenInclude(d => d.Exercises).ThenInclude(e => e.Exercise)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

    private async Task<bool> ActiveNameExistsAsync(string name, Guid? excludeId, CancellationToken ct)
    {
        var normalized = name.Trim().ToLower();
        return await db.Exercises.AnyAsync(x => x.IsActive && x.Name.ToLower() == normalized && (!excludeId.HasValue || x.Id != excludeId.Value), ct);
    }

    private static Dictionary<string, string> ValidateExercise(string name, string? videoUrl)
    {
        var errors = new Dictionary<string, string>();
        if (string.IsNullOrWhiteSpace(name) || name.Trim().Length < 2) errors["name"] = "Name is required.";
        var videoError = ValidateVideoUrl(videoUrl);
        if (videoError is not null) errors["videoUrl"] = videoError;
        return errors;
    }

    internal static string? ValidateVideoUrl(string? videoUrl)
    {
        if (string.IsNullOrWhiteSpace(videoUrl)) return null;
        var trimmed = videoUrl.Trim();
        if (!Uri.TryCreate(trimmed, UriKind.Absolute, out var uri)) return "Video URL must be a valid absolute URL.";
        if (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps) return "Video URL must start with http:// or https://.";
        return null;
    }

    private static Dictionary<string, string> ValidateTemplate(string name, IReadOnlyList<UpsertTemplateDayRequest> days)
    {
        var errors = new Dictionary<string, string>();
        if (string.IsNullOrWhiteSpace(name) || name.Trim().Length < 2) errors["name"] = "Template name is required.";
        ValidateDayExerciseRows(days.SelectMany(d => d.Exercises), errors);
        return errors;
    }

    private static Dictionary<string, string> ValidatePlan(string name, DateOnly startDate, DateOnly? endDate, IReadOnlyList<UpsertPlanDayRequest>? days, bool fromTemplate)
    {
        var errors = new Dictionary<string, string>();
        if (string.IsNullOrWhiteSpace(name) || name.Trim().Length < 2) errors["name"] = "Plan name is required.";
        if (endDate.HasValue && endDate.Value < startDate) errors["endDate"] = "End date must be on or after start date.";
        if (!fromTemplate && (days is null || days.Count == 0)) errors["days"] = "Add at least one day or choose a template.";
        return errors;
    }

    private static Dictionary<string, string> ValidatePlanDays(IReadOnlyList<UpsertPlanDayRequest> days)
    {
        var errors = new Dictionary<string, string>();
        if (days.Count == 0) errors["days"] = "Plan must have at least one day.";
        ValidateDayExerciseRows(days.SelectMany(d => d.Exercises), errors);
        return errors;
    }

    private static void ValidateDayExerciseRows(IEnumerable<UpsertPlanExerciseRequest> exercises, Dictionary<string, string> errors) => ValidateExerciseRows(exercises.Select(x => (x.RepsMin, x.RepsMax, x.DurationSeconds, x.ExerciseName, x.ExerciseId)), errors);
    private static void ValidateDayExerciseRows(IEnumerable<UpsertTemplateExerciseRequest> exercises, Dictionary<string, string> errors) => ValidateExerciseRows(exercises.Select(x => (x.RepsMin, x.RepsMax, x.DurationSeconds, x.ExerciseName, x.ExerciseId)), errors);

    private static void ValidateExerciseRows(IEnumerable<(int? RepsMin, int? RepsMax, int? DurationSeconds, string? ExerciseName, Guid? ExerciseId)> exercises, Dictionary<string, string> errors)
    {
        var index = 0;
        foreach (var ex in exercises)
        {
            if (!ex.ExerciseId.HasValue && string.IsNullOrWhiteSpace(ex.ExerciseName))
                errors[$"days.exercises.{index}.exerciseName"] = "Exercise name is required.";
            if (!ex.RepsMin.HasValue && !ex.DurationSeconds.HasValue)
                errors[$"days.exercises.{index}.repsMin"] = "Provide reps or duration.";
            if (ex.RepsMax.HasValue && (!ex.RepsMin.HasValue || ex.RepsMax.Value < ex.RepsMin.Value))
                errors[$"days.exercises.{index}.repsMax"] = "Reps max must be greater than or equal to reps min.";
            index++;
        }
    }

    private async Task ApplyTemplateDaysAsync(WorkoutTemplate template, IReadOnlyList<UpsertTemplateDayRequest> days, CancellationToken ct)
    {
        var exerciseMap = await LoadExercisesByIdsAsync(days.SelectMany(d => d.Exercises).Select(e => e.ExerciseId), ct);
        foreach (var (dayReq, i) in days.OrderBy(x => x.Order).Select((d, i) => (d, i)))
        {
            var day = new WorkoutTemplateDay { Id = Guid.NewGuid(), TemplateId = template.Id, Order = i, Name = dayReq.Name.Trim(), Notes = NullIfWhiteSpace(dayReq.Notes) };
            foreach (var (exReq, j) in dayReq.Exercises.OrderBy(x => x.Order).Select((e, j) => (e, j)))
            {
                var exEntity = exReq.ExerciseId.HasValue && exerciseMap.TryGetValue(exReq.ExerciseId.Value, out var found) ? found : null;
                day.Exercises.Add(new WorkoutTemplateDayExercise
                {
                    Id = Guid.NewGuid(), DayId = day.Id, Order = j, ExerciseId = exEntity?.Id ?? exReq.ExerciseId,
                    ExerciseName = exEntity?.Name ?? exReq.ExerciseName?.Trim() ?? string.Empty,
                    Sets = exReq.Sets, RepsMin = exReq.RepsMin, RepsMax = exReq.RepsMax, DurationSeconds = exReq.DurationSeconds,
                    RestSeconds = exReq.RestSeconds, TargetRpe = exReq.TargetRpe, Tempo = NullIfWhiteSpace(exReq.Tempo), SupersetGroup = NullIfWhiteSpace(exReq.SupersetGroup), Notes = NullIfWhiteSpace(exReq.Notes)
                });
            }
            template.Days.Add(day);
        }
    }

    private async Task ApplyPlanDaysAsync(ClientWorkoutPlan plan, IReadOnlyList<UpsertPlanDayRequest> days, CancellationToken ct)
    {
        var exerciseMap = await LoadExercisesByIdsAsync(days.SelectMany(d => d.Exercises).Select(e => e.ExerciseId), ct);
        foreach (var (dayReq, i) in days.OrderBy(x => x.Order).Select((d, i) => (d, i)))
        {
            var day = new ClientWorkoutDay { Id = Guid.NewGuid(), PlanId = plan.Id, Order = i, Name = dayReq.Name.Trim(), Weekday = dayReq.Weekday, Notes = NullIfWhiteSpace(dayReq.Notes) };
            foreach (var (exReq, j) in dayReq.Exercises.OrderBy(x => x.Order).Select((e, j) => (e, j)))
            {
                day.Exercises.Add(BuildPlanExercise(day.Id, exReq, j, exerciseMap));
            }
            plan.Days.Add(day);
        }
    }

    private async Task ReplacePlanDaysAsync(ClientWorkoutPlan plan, IReadOnlyList<UpsertPlanDayRequest> days, CancellationToken ct)
    {
        var exerciseMap = await LoadExercisesByIdsAsync(days.SelectMany(d => d.Exercises).Select(e => e.ExerciseId), ct);
        var existingDays = plan.Days.ToList();
        var existingExercises = existingDays.SelectMany(d => d.Exercises).ToList();
        var usedDayIds = new HashSet<Guid>();
        var usedExerciseIds = new HashSet<Guid>();
        var now = clock.UtcNow;

        foreach (var (dayReq, i) in days.OrderBy(x => x.Order).Select((d, i) => (d, i)))
        {
            var day = dayReq.Id.HasValue ? existingDays.FirstOrDefault(d => d.Id == dayReq.Id.Value) : null;
            if (day is null)
            {
                day = new ClientWorkoutDay { Id = Guid.NewGuid(), PlanId = plan.Id };
                db.ClientWorkoutDays.Add(day);
                plan.Days.Add(day);
            }
            usedDayIds.Add(day.Id);
            day.Order = i;
            day.Name = dayReq.Name.Trim();
            day.Weekday = dayReq.Weekday;
            day.Notes = NullIfWhiteSpace(dayReq.Notes);
            day.IsRemoved = false;
            day.RemovedAtUtc = null;

            foreach (var (exReq, j) in dayReq.Exercises.OrderBy(x => x.Order).Select((e, j) => (e, j)))
            {
                var ex = exReq.Id.HasValue ? existingExercises.FirstOrDefault(e => e.Id == exReq.Id.Value && e.DayId == day.Id) : null;
                var exEntity = exReq.ExerciseId.HasValue && exerciseMap.TryGetValue(exReq.ExerciseId.Value, out var found) ? found : null;
                if (ex is null)
                {
                    ex = BuildPlanExercise(day.Id, exReq, j, exerciseMap);
                    db.ClientWorkoutDayExercises.Add(ex);
                    day.Exercises.Add(ex);
                }
                else
                {
                    ex.Order = j;
                    ex.ExerciseId = exEntity?.Id ?? exReq.ExerciseId;
                    ex.ExerciseName = exEntity?.Name ?? exReq.ExerciseName?.Trim() ?? string.Empty;
                    ex.Sets = exReq.Sets;
                    ex.RepsMin = exReq.RepsMin;
                    ex.RepsMax = exReq.RepsMax;
                    ex.DurationSeconds = exReq.DurationSeconds;
                    ex.RestSeconds = exReq.RestSeconds;
                    ex.TargetRpe = exReq.TargetRpe;
                    ex.Tempo = NullIfWhiteSpace(exReq.Tempo);
                    ex.SupersetGroup = NullIfWhiteSpace(exReq.SupersetGroup);
                    ex.Notes = NullIfWhiteSpace(exReq.Notes);
                    ex.IsRemoved = false;
                    ex.RemovedAtUtc = null;
                }
                usedExerciseIds.Add(ex.Id);
            }
        }

        var removedExercises = existingExercises.Where(e => !usedExerciseIds.Contains(e.Id)).ToList();
        var removedExerciseIds = removedExercises.Select(e => e.Id).ToList();
        HashSet<Guid> referencedExerciseIds = [];
        if (removedExerciseIds.Count > 0)
        {
            referencedExerciseIds = (await db.WorkoutSetLogs.AsNoTracking()
                .Where(l => removedExerciseIds.Contains(l.DayExerciseId))
                .Select(l => l.DayExerciseId)
                .Distinct()
                .ToListAsync(ct)).ToHashSet();

            foreach (var ex in removedExercises)
            {
                if (referencedExerciseIds.Contains(ex.Id))
                {
                    ex.IsRemoved = true;
                    ex.RemovedAtUtc ??= now;
                }
                else
                {
                    db.ClientWorkoutDayExercises.Remove(ex);
                }
            }
        }

        var removedDays = existingDays.Where(d => !usedDayIds.Contains(d.Id)).ToList();
        var removedDayIds = removedDays.Select(d => d.Id).ToList();
        if (removedDayIds.Count > 0)
        {
            var referencedDayIds = (await db.WorkoutSessions.AsNoTracking()
                .Where(s => removedDayIds.Contains(s.DayId))
                .Select(s => s.DayId)
                .Distinct()
                .ToListAsync(ct)).ToHashSet();

            foreach (var day in removedDays)
            {
                var dayExerciseIds = day.Exercises.Select(e => e.Id).ToList();
                var hasReferencedExercise = day.Exercises.Any(e => referencedExerciseIds.Contains(e.Id) || e.IsRemoved);
                if (!hasReferencedExercise && dayExerciseIds.Count > 0)
                {
                    // May have logs not in removedExerciseIds set (e.g. previously soft-removed but still referenced)
                    hasReferencedExercise = await db.WorkoutSetLogs.AsNoTracking().AnyAsync(l => dayExerciseIds.Contains(l.DayExerciseId), ct);
                }

                var hasSessionRef = referencedDayIds.Contains(day.Id);
                if (hasSessionRef || hasReferencedExercise)
                {
                    day.IsRemoved = true;
                    day.RemovedAtUtc ??= now;
                    // Ensure any remaining child exercises with logs are soft-removed, delete the rest
                    foreach (var ex in day.Exercises.ToList())
                    {
                        if (ex.IsRemoved) continue;
                        var exHasLogs = referencedExerciseIds.Contains(ex.Id)
                            || await db.WorkoutSetLogs.AsNoTracking().AnyAsync(l => l.DayExerciseId == ex.Id, ct);
                        if (exHasLogs)
                        {
                            ex.IsRemoved = true;
                            ex.RemovedAtUtc ??= now;
                        }
                        else
                        {
                            db.ClientWorkoutDayExercises.Remove(ex);
                        }
                    }
                }
                else
                {
                    // No history at all: safe to hard-delete day and its non-referenced exercises
                    var deletableExercises = day.Exercises.Where(e => !e.IsRemoved && !referencedExerciseIds.Contains(e.Id)).ToList();
                    if (deletableExercises.Count > 0) db.ClientWorkoutDayExercises.RemoveRange(deletableExercises);
                    // any previously soft-removed exercise with logs would have made hasReferencedExercise true
                    db.ClientWorkoutDays.Remove(day);
                }
            }
        }
    }

    private static ClientWorkoutDayExercise BuildPlanExercise(Guid dayId, UpsertPlanExerciseRequest exReq, int order, IReadOnlyDictionary<Guid, Exercise> exerciseMap)
    {
        var exEntity = exReq.ExerciseId.HasValue && exerciseMap.TryGetValue(exReq.ExerciseId.Value, out var found) ? found : null;
        return new ClientWorkoutDayExercise
        {
            Id = Guid.NewGuid(),
            DayId = dayId,
            Order = order,
            ExerciseId = exEntity?.Id ?? exReq.ExerciseId,
            ExerciseName = exEntity?.Name ?? exReq.ExerciseName?.Trim() ?? string.Empty,
            Sets = exReq.Sets,
            RepsMin = exReq.RepsMin,
            RepsMax = exReq.RepsMax,
            DurationSeconds = exReq.DurationSeconds,
            RestSeconds = exReq.RestSeconds,
            TargetRpe = exReq.TargetRpe,
            Tempo = NullIfWhiteSpace(exReq.Tempo),
            SupersetGroup = NullIfWhiteSpace(exReq.SupersetGroup),
            Notes = NullIfWhiteSpace(exReq.Notes)
        };
    }

    private async Task<Dictionary<Guid, Exercise>> LoadExercisesByIdsAsync(IEnumerable<Guid?> ids, CancellationToken ct)
    {
        var list = ids.Where(x => x.HasValue).Select(x => x!.Value).Distinct().ToList();
        if (list.Count == 0) return new Dictionary<Guid, Exercise>();
        return await db.Exercises.Where(x => list.Contains(x.Id)).ToDictionaryAsync(x => x.Id, ct);
    }

    private static async Task<IReadOnlyList<ExerciseProgressPointDto>> BuildProgressAsync(IQueryable<WorkoutSession> sessionsQuery, string exerciseName, CancellationToken ct)
    {
        var normalized = exerciseName.Trim().ToLower();
        var rows = await sessionsQuery
            .Where(s => s.Status == WorkoutSessionStatus.Completed)
            .SelectMany(s => s.SetLogs.Select(l => new { s.SessionDate, ExerciseName = l.DayExercise.ExerciseName, l.WeightKg, l.Reps }))
            .Where(x => x.ExerciseName.ToLower() == normalized)
            .ToListAsync(ct);

        return rows
            .GroupBy(x => x.SessionDate)
            .OrderBy(g => g.Key)
            .Select(g => new ExerciseProgressPointDto(
                g.Key,
                g.Max(x => x.WeightKg),
                g.Sum(x => (x.WeightKg ?? 0m) * (x.Reps ?? 0))))
            .ToList();
    }

    internal static Weekday ToWeekday(DayOfWeek day) => day switch
    {
        DayOfWeek.Saturday => Weekday.Saturday,
        DayOfWeek.Sunday => Weekday.Sunday,
        DayOfWeek.Monday => Weekday.Monday,
        DayOfWeek.Tuesday => Weekday.Tuesday,
        DayOfWeek.Wednesday => Weekday.Wednesday,
        DayOfWeek.Thursday => Weekday.Thursday,
        DayOfWeek.Friday => Weekday.Friday,
        _ => Weekday.Saturday
    };

    private static string? NullIfWhiteSpace(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    private static string? NormalizeVideoUrl(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        return value.Trim();
    }

    private static WorkoutOperationResult<T> Ok<T>(T data) => new(true, data);
    private static WorkoutOperationResult<T> NotFound<T>(string message) => new(false, default, "not_found", message);
    private static WorkoutOperationResult<T> ValidationError<T>(IReadOnlyDictionary<string, string> errors, string message = "Validation failed.") =>
        new(false, default, "validation_error", message, errors);
}
