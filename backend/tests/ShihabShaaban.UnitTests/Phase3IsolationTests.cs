using System.Reflection;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Application.DTOs.Workouts;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Data;
using ShihabShaaban.Infrastructure.Services;

namespace ShihabShaaban.UnitTests;

/// <summary>
/// PART 0 isolation regression suite: client A data must never be readable or mutable by client B,
/// client payloads never expose coach-only fields, coach stays read-only on logs, and archiving
/// library items never mutates assigned plans.
/// </summary>
public class Phase3IsolationTests
{
    private sealed class FixedEgyptClock(DateTime utcNow, DateOnly today) : IEgyptClock
    {
        public DateTime UtcNow { get; set; } = utcNow;
        public DateOnly Today { get; set; } = today;
    }

    private static AppDbContext CreateDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .ConfigureWarnings(w => w.Ignore(Microsoft.EntityFrameworkCore.Diagnostics.InMemoryEventId.TransactionIgnoredWarning))
            .Options;
        return new AppDbContext(options);
    }

    private static (WorkoutService service, FixedEgyptClock clock, AppDbContext db) Create(DateOnly? today = null)
    {
        var db = CreateDb();
        var t = today ?? new DateOnly(2026, 12, 22); // Tuesday
        var clock = new FixedEgyptClock(new DateTime(2026, 12, 22, 10, 0, 0, DateTimeKind.Utc), t);
        return (new WorkoutService(db, clock), clock, db);
    }

    private static User AddClient(AppDbContext db, string name, string email)
    {
        var now = DateTime.UtcNow;
        var user = new User
        {
            Id = Guid.NewGuid(), FullName = name, Email = email, NormalizedEmail = email.ToUpperInvariant(),
            PasswordHash = "x", Role = UserRole.Client, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now,
        };
        db.Users.Add(user);
        db.SaveChanges();
        return user;
    }

    private static Exercise AddExercise(AppDbContext db, string name = "Bench Press")
    {
        var now = DateTime.UtcNow;
        var ex = new Exercise
        {
            Id = Guid.NewGuid(), Name = name, MuscleGroup = MuscleGroup.Chest, IsActive = true,
            CreatedAtUtc = now, UpdatedAtUtc = now,
        };
        db.Exercises.Add(ex);
        db.SaveChanges();
        return ex;
    }

    private static UpsertPlanDayRequest Day(string name, Weekday? weekday, params UpsertPlanExerciseRequest[] exercises)
        => new(null, 0, name, weekday, null, exercises);

    private static UpsertPlanExerciseRequest Ex(Guid? exerciseId, string? name, int sets = 3, int? repsMin = 8, int? repsMax = 12)
        => new(null, 0, exerciseId, name, sets, repsMin, repsMax, null, 90, null, null, null, null);

    private static async Task<(ClientWorkoutPlanDto plan, ClientWorkoutSessionDto session)> SeedClientAsync(
        WorkoutService svc, AppDbContext db, User client, Exercise exercise, DateOnly today, string planPrefix)
    {
        var assigned = await svc.AssignPlanToClientAsync(client.Id,
            new AssignWorkoutPlanRequest(null, $"{planPrefix} Plan", "client visible description", "PRIVATE COACH NOTES",
                today, null, WorkoutPlanStatus.Active,
                [Day("Upper", WorkoutHelper.ToWeekday(today.DayOfWeek), Ex(exercise.Id, exercise.Name))]),
            CancellationToken.None);
        Assert.True(assigned.Succeeded);
        var plan = assigned.Data!;
        var dayId = plan.Days[0].Id;
        var dayExerciseId = plan.Days[0].Exercises[0].Id;

        var started = await svc.StartMySessionAsync(client.Id, new StartWorkoutSessionRequest(dayId, today), CancellationToken.None);
        Assert.True(started.Succeeded);
        var logged = await svc.UpsertMySessionSetsAsync(client.Id, started.Data!.Id,
            new UpsertWorkoutSetLogsRequest([new(null, dayExerciseId, 1, 10, 60m, null, 8)]), CancellationToken.None);
        Assert.True(logged.Succeeded);
        var completed = await svc.CompleteMySessionAsync(client.Id, started.Data.Id, new CompleteWorkoutSessionRequest("own note"), CancellationToken.None);
        Assert.True(completed.Succeeded);
        return (plan, completed.Data!);
    }

    private static class WorkoutHelper
    {
        public static Weekday ToWeekday(DayOfWeek d) => WorkoutService.ToWeekday(d);
    }

    [Fact]
    public async Task ClientB_CannotReadClientA_PlanTodaySessionsHistoryOrProgress()
    {
        var (svc, _, db) = Create();
        var a = AddClient(db, "Client A", "a@test.com");
        var b = AddClient(db, "Client B", "b@test.com");
        var ex = AddExercise(db, "Bench Press");
        var today = new DateOnly(2026, 12, 22);
        var (planA, sessionA) = await SeedClientAsync(svc, db, a, ex, today, "A");

        // B has no active plan, no today workout, no history, no progress.
        var planB = await svc.GetMyActivePlanAsync(b.Id, CancellationToken.None);
        Assert.True(planB.Succeeded);
        Assert.Null(planB.Data);
        var todayB = await svc.GetMyTodayWorkoutAsync(b.Id, CancellationToken.None);
        Assert.True(todayB.Succeeded);
        Assert.False(todayB.Data!.HasActivePlan);
        Assert.Null(todayB.Data.Plan);
        Assert.Null(todayB.Data.TodayDay);
        Assert.Null(todayB.Data.TodaySession);
        Assert.Empty(todayB.Data.LastSetValues);
        var historyB = await svc.GetMyHistoryAsync(b.Id, 1, 20, CancellationToken.None);
        Assert.Equal(0, historyB.TotalCount);
        Assert.Empty(historyB.Items);
        var progressB = await svc.GetMyExerciseProgressAsync(b.Id, "Bench Press", CancellationToken.None);
        Assert.True(progressB.Succeeded);
        Assert.Empty(progressB.Data!.Points);

        // Passing A's identifiers into B's client context never returns A's rows.
        var startWithADay = await svc.StartMySessionAsync(b.Id, new StartWorkoutSessionRequest(planA.Days[0].Id, today), CancellationToken.None);
        Assert.False(startWithADay.Succeeded);
        Assert.Equal("not_found", startWithADay.ErrorCode);

        var upsertWithASession = await svc.UpsertMySessionSetsAsync(b.Id, sessionA.Id,
            new UpsertWorkoutSetLogsRequest([new(null, planA.Days[0].Exercises[0].Id, 1, 12, 70m, null, 9)]), CancellationToken.None);
        Assert.False(upsertWithASession.Succeeded);
        Assert.Equal("not_found", upsertWithASession.ErrorCode);

        var completeASession = await svc.CompleteMySessionAsync(b.Id, sessionA.Id, new CompleteWorkoutSessionRequest("hijack"), CancellationToken.None);
        Assert.False(completeASession.Succeeded);
        Assert.Equal("not_found", completeASession.ErrorCode);

        var deleteALog = await svc.DeleteMySetLogAsync(b.Id, sessionA.Id, sessionA.SetLogs[0].Id, CancellationToken.None);
        Assert.False(deleteALog.Succeeded);
        Assert.Equal("not_found", deleteALog.ErrorCode);

        var coachSessionA = await svc.GetClientSessionsForCoachAsync(a.Id, 1, 20, CancellationToken.None);
        Assert.Single(coachSessionA.Items);
        var coachSessionB = await svc.GetClientSessionsForCoachAsync(b.Id, 1, 20, CancellationToken.None);
        Assert.Empty(coachSessionB.Items);
    }

    [Fact]
    public async Task ClientB_CannotPassClientA_DayExerciseId_IntoB_Session()
    {
        var (svc, _, db) = Create();
        var a = AddClient(db, "Client A", "a@test.com");
        var b = AddClient(db, "Client B", "b@test.com");
        var exA = AddExercise(db, "Bench Press");
        var exB = AddExercise(db, "Squat");
        var today = new DateOnly(2026, 12, 22);
        var (planA, sessionA) = await SeedClientAsync(svc, db, a, exA, today, "A");

        var planBRes = await svc.AssignPlanToClientAsync(b.Id,
            new AssignWorkoutPlanRequest(null, "B Plan", null, "B coach notes", today, null, WorkoutPlanStatus.Active,
                [Day("Legs", WorkoutHelper.ToWeekday(today.DayOfWeek), Ex(exB.Id, exB.Name))]), CancellationToken.None);
        Assert.True(planBRes.Succeeded);
        var planB = planBRes.Data!;
        var sessionBRes = await svc.StartMySessionAsync(b.Id, new StartWorkoutSessionRequest(planB.Days[0].Id, today), CancellationToken.None);
        Assert.True(sessionBRes.Succeeded);
        var sessionB = sessionBRes.Data!;

        var injectForeignExercise = await svc.UpsertMySessionSetsAsync(b.Id, sessionB.Id,
            new UpsertWorkoutSetLogsRequest([new(null, planA.Days[0].Exercises[0].Id, 1, 10, 60m, null, 8)]), CancellationToken.None);
        Assert.False(injectForeignExercise.Succeeded);
        Assert.Equal("validation_error", injectForeignExercise.ErrorCode);
        Assert.True(injectForeignExercise.FieldErrors!.ContainsKey("setLogs"));

        // B's session remains clean and A's log is untouched.
        var historyB = await svc.GetMyHistoryAsync(b.Id, 1, 20, CancellationToken.None);
        Assert.Empty(historyB.Items[0].SetLogs);
        var historyA = await svc.GetMyHistoryAsync(a.Id, 1, 20, CancellationToken.None);
        Assert.Single(historyA.Items[0].SetLogs);
        Assert.Equal(sessionA.SetLogs[0].Id, historyA.Items[0].SetLogs[0].Id);
    }

    [Fact]
    public async Task ClientPayloads_NeverContainCoachNotes_OrCoachOnlyFields()
    {
        var (svc, _, db) = Create();
        var a = AddClient(db, "Client A", "a@test.com");
        var ex = AddExercise(db);
        var today = new DateOnly(2026, 12, 22);
        await SeedClientAsync(svc, db, a, ex, today, "A");

        var active = await svc.GetMyActivePlanAsync(a.Id, CancellationToken.None);
        var todayDto = await svc.GetMyTodayWorkoutAsync(a.Id, CancellationToken.None);
        var history = await svc.GetMyHistoryAsync(a.Id, 1, 20, CancellationToken.None);

        var payloads = new object[] { active.Data!, todayDto.Data!, history };
        foreach (var payload in payloads)
        {
            var json = JsonSerializer.Serialize(payload);
            Assert.DoesNotContain("coachNotes", json, StringComparison.OrdinalIgnoreCase);
            Assert.DoesNotContain("PRIVATE COACH NOTES", json, StringComparison.Ordinal);
            Assert.DoesNotContain("clientEmail", json, StringComparison.OrdinalIgnoreCase);
            Assert.DoesNotContain("clientFullName", json, StringComparison.OrdinalIgnoreCase);
            Assert.DoesNotContain("coachNotes", json);
        }
        Assert.DoesNotContain("coachNotes", typeof(ClientWorkoutPlanViewDto).GetProperties().Select(p => p.Name));
        Assert.DoesNotContain("coachNotes", typeof(ClientTodayWorkoutDto).GetProperties().Select(p => p.Name));
        Assert.DoesNotContain("coachNotes", typeof(ClientWorkoutSessionDto).GetProperties().Select(p => p.Name));
    }

    [Fact]
    public void Coach_IsReadOnly_OnSetLogs_AndSessions()
    {
        var methods = typeof(IWorkoutService).GetMethods(BindingFlags.Public | BindingFlags.Instance);
        foreach (var m in methods)
        {
            var isSessionOrLogMutation = (m.Name.Contains("SetLog", StringComparison.Ordinal) ||
                                          m.Name.Contains("Session", StringComparison.Ordinal)) &&
                                         !m.Name.StartsWith("Get", StringComparison.Ordinal);
            if (!isSessionOrLogMutation) continue;
            // Every session/log mutation is strictly client-owned (first parameter is clientUserId).
            var parameters = m.GetParameters();
            Assert.True(parameters.Length > 0 && parameters[0].ParameterType == typeof(Guid),
                $"Unexpected coach mutation method: {m.Name}");
            Assert.Contains("My", m.Name, StringComparison.Ordinal);
        }
        Assert.Contains(methods, m => m.Name == "GetClientSessionsForCoachAsync");
        Assert.Contains(methods, m => m.Name == "GetClientExerciseProgressAsync");
    }

    [Fact]
    public async Task ArchivingExerciseOrTemplate_DoesNotChangeAssignedPlan()
    {
        var (svc, _, db) = Create();
        var a = AddClient(db, "Client A", "a@test.com");
        var ex = AddExercise(db, "Bench Press");
        var today = new DateOnly(2026, 12, 22);

        var templateRes = await svc.CreateTemplateAsync(
            new CreateWorkoutTemplateRequest("Push Template", "desc",
                [new(null, 0, "Push", null, [new(null, 0, ex.Id, ex.Name, 3, 8, 12, null, 90, null, null, null, null)])]),
            CancellationToken.None);
        Assert.True(templateRes.Succeeded);
        var template = templateRes.Data!;

        var assigned = await svc.AssignPlanToClientAsync(a.Id,
            new AssignWorkoutPlanRequest(template.Id, "A Push", null, "private", today, null, WorkoutPlanStatus.Active, null),
            CancellationToken.None);
        Assert.True(assigned.Succeeded);
        var before = assigned.Data!;

        Assert.True((await svc.SetExerciseActiveAsync(ex.Id, false, CancellationToken.None)).Succeeded);
        Assert.True((await svc.SetTemplateActiveAsync(template.Id, false, CancellationToken.None)).Succeeded);

        var after = (await svc.GetPlanAsync(before.Id, CancellationToken.None)).Data!;
        var clientView = (await svc.GetMyActivePlanAsync(a.Id, CancellationToken.None)).Data!;
        var todayDto = (await svc.GetMyTodayWorkoutAsync(a.Id, CancellationToken.None)).Data!;

        Assert.Equal(before.Name, after.Name);
        Assert.Single(after.Days);
        Assert.Equal(before.Days[0].Exercises[0].Id, after.Days[0].Exercises[0].Id);
        Assert.Equal(ex.Name, after.Days[0].Exercises[0].ExerciseName);
        Assert.Equal(ex.Name, clientView.Days[0].Exercises[0].ExerciseName);
        Assert.Equal(ex.Name, todayDto.Plan!.Days[0].Exercises[0].ExerciseName);
        Assert.Equal(MuscleGroup.Chest, todayDto.Plan.Days[0].Exercises[0].MuscleGroup);
        Assert.Equal(MuscleGroup.Chest, clientView.Days[0].Exercises[0].MuscleGroup);
    }

    [Fact]
    public async Task LastSetValues_PrefillIsOwnDataOnly_AndUsesMostRecentSessionLastSet()
    {
        var (svc, clock, db) = Create();
        var a = AddClient(db, "Client A", "a@test.com");
        var b = AddClient(db, "Client B", "b@test.com");
        var ex = AddExercise(db, "Bench Press");
        var today = new DateOnly(2026, 12, 22);
        var (_, sessionA) = await SeedClientAsync(svc, db, a, ex, today, "A");
        var dayExerciseIdA = sessionA.SetLogs[0].DayExerciseId;

        // Add a second, earlier session with different values to ensure recency wins.
        var earlierDate = today.AddDays(-2);
        var earlier = await svc.StartMySessionAsync(a.Id, new StartWorkoutSessionRequest(sessionA.DayId, earlierDate), CancellationToken.None);
        Assert.True(earlier.Succeeded);
        Assert.True((await svc.UpsertMySessionSetsAsync(a.Id, earlier.Data!.Id,
            new UpsertWorkoutSetLogsRequest([new(null, dayExerciseIdA, 1, 5, 40m, null, 6)]), CancellationToken.None)).Succeeded);

        // Client B gets an active plan and logs its own values on the same exercise.
        var planBRes = await svc.AssignPlanToClientAsync(b.Id,
            new AssignWorkoutPlanRequest(null, "B Plan", null, null, today, null, WorkoutPlanStatus.Active,
                [Day("Upper", WorkoutHelper.ToWeekday(today.DayOfWeek), Ex(ex.Id, ex.Name))]), CancellationToken.None);
        var planB = planBRes.Data!;
        var sessionBRes = await svc.StartMySessionAsync(b.Id, new StartWorkoutSessionRequest(planB.Days[0].Id, today), CancellationToken.None);
        var sessionB = sessionBRes.Data!;
        Assert.True((await svc.UpsertMySessionSetsAsync(b.Id, sessionB.Id,
            new UpsertWorkoutSetLogsRequest([new(null, planB.Days[0].Exercises[0].Id, 1, 12, 80m, null, 9)]), CancellationToken.None)).Succeeded);

        var todayA = (await svc.GetMyTodayWorkoutAsync(a.Id, CancellationToken.None)).Data!;
        var todayB = (await svc.GetMyTodayWorkoutAsync(b.Id, CancellationToken.None)).Data!;

        var prefillA = Assert.Single(todayA.LastSetValues);
        Assert.Equal(dayExerciseIdA, prefillA.DayExerciseId);
        Assert.Equal(60m, prefillA.WeightKg);
        Assert.Equal(10, prefillA.Reps);
        Assert.Equal(8, prefillA.Rpe);

        var prefillB = Assert.Single(todayB.LastSetValues);
        Assert.Equal(planB.Days[0].Exercises[0].Id, prefillB.DayExerciseId);
        Assert.Equal(80m, prefillB.WeightKg);
        Assert.Equal(12, prefillB.Reps);
        Assert.NotEqual(dayExerciseIdA, prefillB.DayExerciseId);

        clock.Today = today.AddDays(1);
        var tomorrow = (await svc.GetMyTodayWorkoutAsync(b.Id, CancellationToken.None)).Data!;
        Assert.DoesNotContain(tomorrow.LastSetValues, x => x.DayExerciseId == dayExerciseIdA);
    }
}
