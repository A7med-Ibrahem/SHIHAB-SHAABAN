using ShihabShaaban.Application.DTOs.Workouts;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Application.Interfaces;

public record WorkoutOperationResult<T>(
    bool Succeeded,
    T? Data = default,
    string? ErrorCode = null,
    string? ErrorMessage = null,
    IReadOnlyDictionary<string, string>? FieldErrors = null);

public interface IWorkoutService
{
    Task<PagedExercisesResult> GetExercisesAsync(ExerciseListQuery query, CancellationToken ct);
    Task<WorkoutOperationResult<ExerciseDto>> CreateExerciseAsync(CreateExerciseRequest request, CancellationToken ct);
    Task<WorkoutOperationResult<ExerciseDto>> UpdateExerciseAsync(Guid id, UpdateExerciseRequest request, CancellationToken ct);
    Task<WorkoutOperationResult<ExerciseDto>> SetExerciseActiveAsync(Guid id, bool isActive, CancellationToken ct);
    Task<WorkoutOperationResult<BulkCreateExercisesResultDto>> BulkCreateExercisesAsync(BulkCreateExercisesRequest request, CancellationToken ct);

    Task<PagedWorkoutTemplatesResult> GetTemplatesAsync(string? search, bool includeArchived, int page, int pageSize, CancellationToken ct);
    Task<WorkoutOperationResult<WorkoutTemplateDto>> GetTemplateAsync(Guid id, CancellationToken ct);
    Task<WorkoutOperationResult<WorkoutTemplateDto>> CreateTemplateAsync(CreateWorkoutTemplateRequest request, CancellationToken ct);
    Task<WorkoutOperationResult<WorkoutTemplateDto>> UpdateTemplateAsync(Guid id, UpdateWorkoutTemplateRequest request, CancellationToken ct);
    Task<WorkoutOperationResult<WorkoutTemplateDto>> SetTemplateActiveAsync(Guid id, bool isActive, CancellationToken ct);
    Task<WorkoutOperationResult<WorkoutTemplateDto>> DuplicateTemplateAsync(Guid id, CancellationToken ct);

    Task<PagedClientWorkoutPlansResult> GetClientPlansAsync(Guid clientUserId, int page, int pageSize, CancellationToken ct);
    Task<WorkoutOperationResult<ClientWorkoutPlanDto>> GetPlanAsync(Guid id, CancellationToken ct);
    Task<WorkoutOperationResult<ClientWorkoutPlanDto>> AssignPlanToClientAsync(Guid clientUserId, AssignWorkoutPlanRequest request, CancellationToken ct);
    Task<WorkoutOperationResult<ClientWorkoutPlanDto>> UpdatePlanAsync(Guid id, UpdateWorkoutPlanRequest request, CancellationToken ct);
    Task<WorkoutOperationResult<ClientWorkoutPlanDto>> UpdatePlanStatusAsync(Guid id, WorkoutPlanStatus status, CancellationToken ct);
    Task<WorkoutOperationResult<ClientWorkoutPlanDto>> CopyPlanToClientAsync(Guid id, Guid targetClientUserId, CancellationToken ct);

    Task<PagedWorkoutSessionsResult> GetClientSessionsForCoachAsync(Guid clientUserId, int page, int pageSize, CancellationToken ct);
    Task<WorkoutOperationResult<ExerciseProgressDto>> GetClientExerciseProgressAsync(Guid clientUserId, string exerciseName, CancellationToken ct);
    Task<CoachWorkoutSummaryDto> GetCoachSummaryAsync(CancellationToken ct);

    Task<WorkoutOperationResult<ClientWorkoutPlanViewDto?>> GetMyActivePlanAsync(Guid clientUserId, CancellationToken ct);
    Task<WorkoutOperationResult<ClientTodayWorkoutDto>> GetMyTodayWorkoutAsync(Guid clientUserId, CancellationToken ct);
    Task<WorkoutOperationResult<ClientWorkoutSessionDto>> StartMySessionAsync(Guid clientUserId, StartWorkoutSessionRequest request, CancellationToken ct);
    Task<WorkoutOperationResult<ClientWorkoutSessionDto>> UpsertMySessionSetsAsync(Guid clientUserId, Guid sessionId, UpsertWorkoutSetLogsRequest request, CancellationToken ct);
    Task<WorkoutOperationResult<ClientWorkoutSessionDto>> CompleteMySessionAsync(Guid clientUserId, Guid sessionId, CompleteWorkoutSessionRequest request, CancellationToken ct);
    Task<WorkoutOperationResult<object>> DeleteMySetLogAsync(Guid clientUserId, Guid sessionId, Guid setLogId, CancellationToken ct);
    Task<PagedClientWorkoutSessionsResult> GetMyHistoryAsync(Guid clientUserId, int page, int pageSize, CancellationToken ct);
    Task<WorkoutOperationResult<ExerciseProgressDto>> GetMyExerciseProgressAsync(Guid clientUserId, string exerciseName, CancellationToken ct);
}
