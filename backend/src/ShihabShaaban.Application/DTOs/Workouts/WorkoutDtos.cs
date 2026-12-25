using System.ComponentModel.DataAnnotations;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Application.DTOs.Workouts;

public record ExerciseDto(
    Guid Id,
    string Name,
    MuscleGroup MuscleGroup,
    string? Equipment,
    string? Instructions,
    string? VideoUrl,
    bool IsActive,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public record CreateExerciseRequest(
    [Required, MaxLength(200), MinLength(2)] string Name,
    [Required] MuscleGroup MuscleGroup,
    [MaxLength(100)] string? Equipment,
    [MaxLength(4000)] string? Instructions,
    [MaxLength(500)] string? VideoUrl);

public record UpdateExerciseRequest(
    [Required, MaxLength(200), MinLength(2)] string Name,
    [Required] MuscleGroup MuscleGroup,
    [MaxLength(100)] string? Equipment,
    [MaxLength(4000)] string? Instructions,
    [MaxLength(500)] string? VideoUrl);

public record SetExerciseActiveRequest(bool IsActive);

public record BulkCreateExercisesRequest(
    [Required] IReadOnlyList<string> Names,
    [Required] MuscleGroup DefaultMuscleGroup);

public record BulkCreateExercisesResultDto(
    int CreatedCount,
    int SkippedCount,
    IReadOnlyList<string> CreatedNames,
    IReadOnlyList<string> SkippedNames);

public record PagedExercisesResult(
    IReadOnlyList<ExerciseDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);

public record ExerciseListQuery(
    string? Search = null,
    MuscleGroup? MuscleGroup = null,
    bool IncludeArchived = false,
    int Page = 1,
    int PageSize = 20);

public record TemplateExerciseDto(
    Guid Id,
    int Order,
    Guid? ExerciseId,
    string ExerciseName,
    int Sets,
    int? RepsMin,
    int? RepsMax,
    int? DurationSeconds,
    int? RestSeconds,
    int? TargetRpe,
    string? Tempo,
    string? SupersetGroup,
    string? Notes);

public record TemplateDayDto(
    Guid Id,
    int Order,
    string Name,
    string? Notes,
    IReadOnlyList<TemplateExerciseDto> Exercises);

public record WorkoutTemplateListItemDto(
    Guid Id,
    string Name,
    string? Description,
    bool IsActive,
    int DayCount,
    int ExerciseCount,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public record WorkoutTemplateDto(
    Guid Id,
    string Name,
    string? Description,
    bool IsActive,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc,
    IReadOnlyList<TemplateDayDto> Days);

public record PagedWorkoutTemplatesResult(
    IReadOnlyList<WorkoutTemplateListItemDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);

public record UpsertTemplateExerciseRequest(
    Guid? Id,
    [Range(0, 500)] int Order,
    Guid? ExerciseId,
    [MaxLength(200)] string? ExerciseName,
    [Range(1, 20)] int Sets,
    [Range(1, 200)] int? RepsMin,
    [Range(1, 200)] int? RepsMax,
    [Range(5, 3600)] int? DurationSeconds,
    [Range(0, 900)] int? RestSeconds,
    [Range(1, 10)] int? TargetRpe,
    [MaxLength(20)] string? Tempo,
    [MaxLength(5)] string? SupersetGroup,
    [MaxLength(1000)] string? Notes);

public record UpsertTemplateDayRequest(
    Guid? Id,
    [Range(0, 500)] int Order,
    [Required, MaxLength(100), MinLength(1)] string Name,
    [MaxLength(1000)] string? Notes,
    [Required] IReadOnlyList<UpsertTemplateExerciseRequest> Exercises);

public record CreateWorkoutTemplateRequest(
    [Required, MaxLength(200), MinLength(2)] string Name,
    [MaxLength(1000)] string? Description,
    [Required] IReadOnlyList<UpsertTemplateDayRequest> Days);

public record UpdateWorkoutTemplateRequest(
    [Required, MaxLength(200), MinLength(2)] string Name,
    [MaxLength(1000)] string? Description,
    [Required] IReadOnlyList<UpsertTemplateDayRequest> Days);

public record SetTemplateActiveRequest(bool IsActive);

public record PlanExerciseDto(
    Guid Id,
    int Order,
    Guid? ExerciseId,
    string ExerciseName,
    int Sets,
    int? RepsMin,
    int? RepsMax,
    int? DurationSeconds,
    int? RestSeconds,
    int? TargetRpe,
    string? Tempo,
    string? SupersetGroup,
    string? Notes,
    string? VideoUrl,
    string? Instructions,
    MuscleGroup? MuscleGroup);

public record PlanDayDto(
    Guid Id,
    int Order,
    string Name,
    Weekday? Weekday,
    string? Notes,
    IReadOnlyList<PlanExerciseDto> Exercises);

public record ClientWorkoutPlanListItemDto(
    Guid Id,
    Guid ClientUserId,
    string ClientFullName,
    string ClientEmail,
    Guid? SourceTemplateId,
    string Name,
    WorkoutPlanStatus Status,
    DateOnly StartDate,
    DateOnly? EndDate,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public record ClientWorkoutPlanDto(
    Guid Id,
    Guid ClientUserId,
    string ClientFullName,
    string ClientEmail,
    Guid? SourceTemplateId,
    string Name,
    string? Description,
    string? CoachNotes,
    WorkoutPlanStatus Status,
    DateOnly StartDate,
    DateOnly? EndDate,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc,
    IReadOnlyList<PlanDayDto> Days);

public record ClientWorkoutPlanViewDto(
    Guid Id,
    string Name,
    string? Description,
    WorkoutPlanStatus Status,
    DateOnly StartDate,
    DateOnly? EndDate,
    DateTime UpdatedAtUtc,
    IReadOnlyList<PlanDayDto> Days);

public record PagedClientWorkoutPlansResult(
    IReadOnlyList<ClientWorkoutPlanListItemDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);

public record UpsertPlanExerciseRequest(
    Guid? Id,
    [Range(0, 500)] int Order,
    Guid? ExerciseId,
    [MaxLength(200)] string? ExerciseName,
    [Range(1, 20)] int Sets,
    [Range(1, 200)] int? RepsMin,
    [Range(1, 200)] int? RepsMax,
    [Range(5, 3600)] int? DurationSeconds,
    [Range(0, 900)] int? RestSeconds,
    [Range(1, 10)] int? TargetRpe,
    [MaxLength(20)] string? Tempo,
    [MaxLength(5)] string? SupersetGroup,
    [MaxLength(1000)] string? Notes);

public record UpsertPlanDayRequest(
    Guid? Id,
    [Range(0, 500)] int Order,
    [Required, MaxLength(100), MinLength(1)] string Name,
    Weekday? Weekday,
    [MaxLength(1000)] string? Notes,
    [Required] IReadOnlyList<UpsertPlanExerciseRequest> Exercises);

public record AssignWorkoutPlanRequest(
    Guid? TemplateId,
    [Required, MaxLength(200), MinLength(2)] string Name,
    [MaxLength(1000)] string? Description,
    [MaxLength(2000)] string? CoachNotes,
    [Required] DateOnly StartDate,
    DateOnly? EndDate,
    WorkoutPlanStatus Status = WorkoutPlanStatus.Active,
    IReadOnlyList<UpsertPlanDayRequest>? Days = null);

public record UpdateWorkoutPlanRequest(
    [Required, MaxLength(200), MinLength(2)] string Name,
    [MaxLength(1000)] string? Description,
    [MaxLength(2000)] string? CoachNotes,
    [Required] DateOnly StartDate,
    DateOnly? EndDate,
    WorkoutPlanStatus Status,
    [Required] IReadOnlyList<UpsertPlanDayRequest> Days);

public record UpdateWorkoutPlanStatusRequest([Required] WorkoutPlanStatus Status);

public record WorkoutSetLogDto(
    Guid Id,
    Guid SessionId,
    Guid DayExerciseId,
    int SetNumber,
    int? Reps,
    decimal? WeightKg,
    int? DurationSeconds,
    int? Rpe,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public record WorkoutSessionDto(
    Guid Id,
    Guid ClientUserId,
    string ClientFullName,
    string ClientEmail,
    Guid PlanId,
    string PlanName,
    Guid DayId,
    string DayName,
    DateOnly SessionDate,
    WorkoutSessionStatus Status,
    string? ClientNotes,
    DateTime StartedAtUtc,
    DateTime? CompletedAtUtc,
    IReadOnlyList<WorkoutSetLogDto> SetLogs);

public record ClientWorkoutSessionDto(
    Guid Id,
    Guid PlanId,
    Guid DayId,
    string DayName,
    DateOnly SessionDate,
    WorkoutSessionStatus Status,
    string? ClientNotes,
    DateTime StartedAtUtc,
    DateTime? CompletedAtUtc,
    IReadOnlyList<WorkoutSetLogDto> SetLogs);

public record PagedWorkoutSessionsResult(
    IReadOnlyList<WorkoutSessionDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);

public record PagedClientWorkoutSessionsResult(
    IReadOnlyList<ClientWorkoutSessionDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);

public record StartWorkoutSessionRequest(
    [Required] Guid DayId,
    DateOnly? SessionDate);

public record UpsertWorkoutSetLogRequest(
    Guid? Id,
    [Required] Guid DayExerciseId,
    [Range(1, 30)] int SetNumber,
    [Range(0, 500)] int? Reps,
    [Range(typeof(decimal), "0", "1000")] decimal? WeightKg,
    [Range(5, 3600)] int? DurationSeconds,
    [Range(1, 10)] int? Rpe);

public record UpsertWorkoutSetLogsRequest(
    [Required] IReadOnlyList<UpsertWorkoutSetLogRequest> SetLogs);

public record CompleteWorkoutSessionRequest([MaxLength(1000)] string? ClientNotes);

public record ExerciseProgressPointDto(
    DateOnly SessionDate,
    decimal? MaxWeightKg,
    decimal? TotalVolume);

public record ExerciseProgressDto(
    string ExerciseName,
    IReadOnlyList<ExerciseProgressPointDto> Points);

public record CoachWorkoutSummaryDto(
    int ActivePlansCount,
    int ClientsWithoutActivePlanCount,
    int SessionsCompletedLast7DaysCount);

public record ClientLastSetValueDto(
    Guid DayExerciseId,
    decimal? WeightKg,
    int? Reps,
    int? DurationSeconds,
    int? Rpe);

public record ClientTodayWorkoutDto(
    DateOnly Today,
    Weekday Weekday,
    bool HasActivePlan,
    ClientWorkoutPlanViewDto? Plan,
    PlanDayDto? TodayDay,
    ClientWorkoutSessionDto? TodaySession,
    IReadOnlyList<ClientLastSetValueDto> LastSetValues);
