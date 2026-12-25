using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Application.DTOs.Workouts;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Data;
using ShihabShaaban.Infrastructure.Services;

namespace ShihabShaaban.UnitTests;

public class Phase3WorkoutServiceTests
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

    private static (WorkoutService service, FixedEgyptClock clock, AppDbContext db) Create()
    {
        var db = CreateDb();
        var clock = new FixedEgyptClock(new DateTime(2026, 12, 22, 10, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 12, 22));
        return (new WorkoutService(db, clock), clock, db);
    }

    private static User AddClient(AppDbContext db, string name = "Client A", string email = "a@test.com")
    {
        var now = DateTime.UtcNow;
        var user = new User { Id = Guid.NewGuid(), FullName = name, Email = email, NormalizedEmail = email.ToUpperInvariant(), PasswordHash = "x", Role = UserRole.Client, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now };
        db.Users.Add(user);
        db.SaveChanges();
        return user;
    }

    private static Exercise AddExercise(AppDbContext db, string name = "Bench Press")
    {
        var now = DateTime.UtcNow;
        var ex = new Exercise { Id = Guid.NewGuid(), Name = name, MuscleGroup = MuscleGroup.Chest, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now };
        db.Exercises.Add(ex);
        db.SaveChanges();
        return ex;
    }

    private static UpsertPlanDayRequest Day(string name, Weekday? weekday, params UpsertPlanExerciseRequest[] exercises)
        => new(null, 0, name, weekday, null, exercises);

    private static UpsertPlanExerciseRequest Ex(Guid? exerciseId, string? name, int sets = 3, int? repsMin = 8, int? repsMax = 12)
        => new(null, 0, exerciseId, name, sets, repsMin, repsMax, null, 90, null, null, null, null);

    [Fact]
    public async Task AssignPlan_MakesPreviousActiveArchived_Atomically()
    {
        var (svc, clock, db) = Create();
        var client = AddClient(db);
        var ex = AddExercise(db);

        var r1 = await svc.AssignPlanToClientAsync(client.Id, new AssignWorkoutPlanRequest(null, "Plan 1", null, null, new DateOnly(2026,12,22), null, WorkoutPlanStatus.Active, [Day("Day 1", Weekday.Monday, Ex(ex.Id, ex.Name))]), CancellationToken.None);
        Assert.True(r1.Succeeded);
        var r2 = await svc.AssignPlanToClientAsync(client.Id, new AssignWorkoutPlanRequest(null, "Plan 2", null, null, new DateOnly(2026,12,22), null, WorkoutPlanStatus.Active, [Day("Day 1", Weekday.Tuesday, Ex(ex.Id, ex.Name))]), CancellationToken.None);
        Assert.True(r2.Succeeded);

        var plans = await db.ClientWorkoutPlans.Where(p => p.ClientUserId == client.Id).OrderBy(p => p.CreatedAtUtc).ToListAsync();
        Assert.Equal(2, plans.Count);
        Assert.Equal(WorkoutPlanStatus.Archived, plans[0].Status);
        Assert.Equal(WorkoutPlanStatus.Active, plans[1].Status);
    }

    [Fact]
    public async Task TemplateToPlanCopy_IsIndependent()
    {
        var (svc, _, db) = Create();
        var client = AddClient(db);
        var ex = AddExercise(db, "Squat");

        var t = await svc.CreateTemplateAsync(new CreateWorkoutTemplateRequest("T1", null, [new UpsertTemplateDayRequest(null,0,"D1",null,[new UpsertTemplateExerciseRequest(null,0,ex.Id,ex.Name,3,5,5,null,120,null,null,null,null)])]), CancellationToken.None);
        Assert.True(t.Succeeded);

        var assigned = await svc.AssignPlanToClientAsync(client.Id, new AssignWorkoutPlanRequest(t.Data!.Id, "P1", null, "coach note", new DateOnly(2026,12,22), null, WorkoutPlanStatus.Active, null), CancellationToken.None);
        Assert.True(assigned.Succeeded);

        // edit template
        var upd = await svc.UpdateTemplateAsync(t.Data.Id, new UpdateWorkoutTemplateRequest("T1 changed", "desc", [new UpsertTemplateDayRequest(null,0,"Changed",null,[new UpsertTemplateExerciseRequest(null,0,ex.Id,ex.Name,4,8,10,null,90,null,null,null,null)])]), CancellationToken.None);
        Assert.True(upd.Succeeded);
        // archive exercise
        var archEx = await svc.SetExerciseActiveAsync(ex.Id, false, CancellationToken.None);
        Assert.True(archEx.Succeeded);

        var plan = await svc.GetPlanAsync(assigned.Data!.Id, CancellationToken.None);
        Assert.True(plan.Succeeded);
        Assert.Equal("P1", plan.Data!.Name);
        Assert.Equal("D1", plan.Data.Days[0].Name);
        Assert.Equal(5, plan.Data.Days[0].Exercises[0].RepsMin);
        Assert.Equal("Squat", plan.Data.Days[0].Exercises[0].ExerciseName);
    }
    [Fact]
    public async Task UpdatePlan_RemovingExerciseWithLogs_KeepsLogsReadableAndHidesExerciseFromPlan()
    {
        var (svc, clock, db) = Create();
        var client = AddClient(db);
        var ex1 = AddExercise(db, "Squat");
        var ex2 = AddExercise(db, "Press");

        var assigned = await svc.AssignPlanToClientAsync(client.Id, new AssignWorkoutPlanRequest(null, "P1", null, null, new DateOnly(2026,12,20), null, WorkoutPlanStatus.Active,
            [Day("Day 1", Weekday.Monday, Ex(ex1.Id, ex1.Name), Ex(ex2.Id, ex2.Name))]), CancellationToken.None);
        Assert.True(assigned.Succeeded);
        var plan = assigned.Data!;
        var day = plan.Days[0];
        var ex1Row = day.Exercises[0];
        var ex2Row = day.Exercises[1];

        clock.Today = new DateOnly(2026, 12, 22);
        var session = await svc.StartMySessionAsync(client.Id, new StartWorkoutSessionRequest(day.Id, new DateOnly(2026,12,22)), CancellationToken.None);
        Assert.True(session.Succeeded);
        var up = await svc.UpsertMySessionSetsAsync(client.Id, session.Data!.Id, new UpsertWorkoutSetLogsRequest([
            new UpsertWorkoutSetLogRequest(null, ex1Row.Id, 1, 8, 100m, null, 8)
        ]), CancellationToken.None);
        Assert.True(up.Succeeded);
        var completed = await svc.CompleteMySessionAsync(client.Id, session.Data.Id, new CompleteWorkoutSessionRequest(null), CancellationToken.None);
        Assert.True(completed.Succeeded);

        var update = await svc.UpdatePlanAsync(plan.Id, new UpdateWorkoutPlanRequest("P1", null, null, new DateOnly(2026,12,20), null, WorkoutPlanStatus.Active,
            [new UpsertPlanDayRequest(day.Id, 0, "Day 1", Weekday.Monday, null, [new UpsertPlanExerciseRequest(ex2Row.Id, 0, ex2.Id, ex2.Name, 3, 8, 12, null, 90, null, null, null, null)])]
        ), CancellationToken.None);
        Assert.True(update.Succeeded);
        Assert.Single(update.Data!.Days[0].Exercises);
        Assert.Equal("Press", update.Data.Days[0].Exercises[0].ExerciseName);

        var history = await svc.GetMyHistoryAsync(client.Id, 1, 20, CancellationToken.None);
        Assert.Single(history.Items);
        Assert.Single(history.Items[0].SetLogs);
        Assert.Equal(ex1Row.Id, history.Items[0].SetLogs[0].DayExerciseId);

        var progress = await svc.GetMyExerciseProgressAsync(client.Id, "Squat", CancellationToken.None);
        Assert.True(progress.Succeeded);
        Assert.Single(progress.Data!.Points);
        Assert.Equal(100m, progress.Data.Points[0].MaxWeightKg);
    }

    [Fact]
    public async Task UpdatePlan_RenameReorder_KeepsIdsAndLogsAttached()
    {
        var (svc, clock, db) = Create();
        var client = AddClient(db);
        var ex1 = AddExercise(db, "Squat");
        var ex2 = AddExercise(db, "Bench");

        var assigned = await svc.AssignPlanToClientAsync(client.Id, new AssignWorkoutPlanRequest(null, "P1", null, null, new DateOnly(2026,12,20), null, WorkoutPlanStatus.Active,
            [Day("Day 1", Weekday.Monday, Ex(ex1.Id, ex1.Name), Ex(ex2.Id, ex2.Name))]), CancellationToken.None);
        var plan = assigned.Data!;
        var day = plan.Days[0];
        var row1 = day.Exercises[0];
        var row2 = day.Exercises[1];

        clock.Today = new DateOnly(2026, 12, 22);
        var session = await svc.StartMySessionAsync(client.Id, new StartWorkoutSessionRequest(day.Id, new DateOnly(2026,12,22)), CancellationToken.None);
        var upsert = await svc.UpsertMySessionSetsAsync(client.Id, session.Data!.Id, new UpsertWorkoutSetLogsRequest([new UpsertWorkoutSetLogRequest(null, row1.Id, 1, 5, 120m, null, null)]), CancellationToken.None);
        Assert.True(upsert.Succeeded);
        var completed = await svc.CompleteMySessionAsync(client.Id, session.Data.Id, new CompleteWorkoutSessionRequest(null), CancellationToken.None);
        Assert.True(completed.Succeeded);

        var update = await svc.UpdatePlanAsync(plan.Id, new UpdateWorkoutPlanRequest("P1 renamed", null, null, new DateOnly(2026,12,20), null, WorkoutPlanStatus.Active,
            [new UpsertPlanDayRequest(day.Id, 0, "Day A", Weekday.Tuesday, null, [
                new UpsertPlanExerciseRequest(row2.Id, 0, ex2.Id, ex2.Name, 3, 8, 12, null, 90, null, null, null, null),
                new UpsertPlanExerciseRequest(row1.Id, 1, ex1.Id, ex1.Name, 5, 5, 5, null, 180, null, null, null, "heavy")
            ])]
        ), CancellationToken.None);
        Assert.True(update.Succeeded);
        var d = update.Data!.Days[0];
        Assert.Equal("Day A", d.Name);
        Assert.Equal(Weekday.Tuesday, d.Weekday);
        Assert.Equal(row2.Id, d.Exercises[0].Id);
        Assert.Equal(row1.Id, d.Exercises[1].Id);
        Assert.Equal(0, d.Exercises[0].Order);
        Assert.Equal(1, d.Exercises[1].Order);

        var progress = await svc.GetMyExerciseProgressAsync(client.Id, "Squat", CancellationToken.None);
        Assert.Single(progress.Data!.Points);
        Assert.Equal(120m, progress.Data.Points[0].MaxWeightKg);
    }

    [Fact]
    public async Task ArchivePlan_KeepsHistoryReadable()
    {
        var (svc, clock, db) = Create();
        var client = AddClient(db);
        var ex = AddExercise(db, "Row");
        var assigned = await svc.AssignPlanToClientAsync(client.Id, new AssignWorkoutPlanRequest(null, "P1", null, null, new DateOnly(2026,12,20), null, WorkoutPlanStatus.Active,
            [Day("Day 1", Weekday.Monday, Ex(ex.Id, ex.Name))]), CancellationToken.None);
        var plan = assigned.Data!;
        var dayId = plan.Days[0].Id;
        var dayExId = plan.Days[0].Exercises[0].Id;

        clock.Today = new DateOnly(2026, 12, 22);
        var session = await svc.StartMySessionAsync(client.Id, new StartWorkoutSessionRequest(dayId, new DateOnly(2026,12,22)), CancellationToken.None);
        await svc.UpsertMySessionSetsAsync(client.Id, session.Data!.Id, new UpsertWorkoutSetLogsRequest([new UpsertWorkoutSetLogRequest(null, dayExId, 1, 10, 60m, null, null)]), CancellationToken.None);
        await svc.CompleteMySessionAsync(client.Id, session.Data.Id, new CompleteWorkoutSessionRequest("done"), CancellationToken.None);

        var archived = await svc.UpdatePlanStatusAsync(plan.Id, WorkoutPlanStatus.Archived, CancellationToken.None);
        Assert.True(archived.Succeeded);
        Assert.Equal(WorkoutPlanStatus.Archived, archived.Data!.Status);

        var history = await svc.GetMyHistoryAsync(client.Id, 1, 20, CancellationToken.None);
        Assert.Single(history.Items);
        Assert.Equal(WorkoutSessionStatus.Completed, history.Items[0].Status);
        Assert.Single(history.Items[0].SetLogs);
    }


    [Fact]
    public async Task StartSession_BlocksFutureAndTooOldDates()
    {
        var (svc, clock, db) = Create();
        var client = AddClient(db);
        var ex = AddExercise(db);
        var assigned = await svc.AssignPlanToClientAsync(client.Id, new AssignWorkoutPlanRequest(null, "P1", null, null, new DateOnly(2026,12,1), null, WorkoutPlanStatus.Active, [Day("D1", Weekday.Monday, Ex(ex.Id, ex.Name))]), CancellationToken.None);
        var dayId = assigned.Data!.Days[0].Id;
        clock.Today = new DateOnly(2026, 12, 22);

        var future = await svc.StartMySessionAsync(client.Id, new StartWorkoutSessionRequest(dayId, new DateOnly(2026,12,23)), CancellationToken.None);
        Assert.False(future.Succeeded);
        var old = await svc.StartMySessionAsync(client.Id, new StartWorkoutSessionRequest(dayId, new DateOnly(2026,12,1)), CancellationToken.None);
        Assert.False(old.Succeeded);
    }

    [Fact]
    public async Task Session_IsUniquePerClientDayDate_AndCompletedEditOnlySameEgyptDay()
    {
        var (svc, clock, db) = Create();
        var client = AddClient(db);
        var ex = AddExercise(db);
        var assigned = await svc.AssignPlanToClientAsync(client.Id, new AssignWorkoutPlanRequest(null, "P1", null, null, new DateOnly(2026,12,1), null, WorkoutPlanStatus.Active, [Day("D1", Weekday.Monday, Ex(ex.Id, ex.Name))]), CancellationToken.None);
        var day = assigned.Data!.Days[0];
        clock.Today = new DateOnly(2026, 12, 22);

        var s1 = await svc.StartMySessionAsync(client.Id, new StartWorkoutSessionRequest(day.Id, new DateOnly(2026,12,22)), CancellationToken.None);
        var s2 = await svc.StartMySessionAsync(client.Id, new StartWorkoutSessionRequest(day.Id, new DateOnly(2026,12,22)), CancellationToken.None);
        Assert.True(s1.Succeeded);
        Assert.True(s2.Succeeded);
        Assert.Equal(s1.Data!.Id, s2.Data!.Id); // same session returned

        var setRes = await svc.UpsertMySessionSetsAsync(client.Id, s1.Data.Id, new UpsertWorkoutSetLogsRequest([new UpsertWorkoutSetLogRequest(null, day.Exercises[0].Id, 1, 8, 50m, null, null)]), CancellationToken.None);
        Assert.True(setRes.Succeeded);
        var complete = await svc.CompleteMySessionAsync(client.Id, s1.Data.Id, new CompleteWorkoutSessionRequest(null), CancellationToken.None);
        Assert.True(complete.Succeeded);

        // next Egypt day - cannot edit
        clock.Today = new DateOnly(2026, 12, 23);
        var editNextDay = await svc.UpsertMySessionSetsAsync(client.Id, s1.Data.Id, new UpsertWorkoutSetLogsRequest([new UpsertWorkoutSetLogRequest(null, day.Exercises[0].Id, 1, 10, 55m, null, null)]), CancellationToken.None);
        Assert.False(editNextDay.Succeeded);
    }

    [Fact]
    public async Task Logging_BlockedOnArchivedPlan_And_SetMustBelongToSessionDay()
    {
        var (svc, clock, db) = Create();
        var client = AddClient(db);
        var ex = AddExercise(db);
        var assigned = await svc.AssignPlanToClientAsync(client.Id, new AssignWorkoutPlanRequest(null, "P1", null, null, new DateOnly(2026,12,1), null, WorkoutPlanStatus.Active, [Day("D1", Weekday.Monday, Ex(ex.Id, ex.Name))]), CancellationToken.None);
        var day = assigned.Data!.Days[0];
        clock.Today = new DateOnly(2026, 12, 22);
        var session = await svc.StartMySessionAsync(client.Id, new StartWorkoutSessionRequest(day.Id, new DateOnly(2026,12,22)), CancellationToken.None);

        var badExercise = await svc.UpsertMySessionSetsAsync(client.Id, session.Data!.Id, new UpsertWorkoutSetLogsRequest([new UpsertWorkoutSetLogRequest(null, Guid.NewGuid(), 1, 8, 50m, null, null)]), CancellationToken.None);
        Assert.False(badExercise.Succeeded);

        await svc.UpdatePlanStatusAsync(assigned.Data.Id, WorkoutPlanStatus.Archived, CancellationToken.None);
        var blocked = await svc.UpsertMySessionSetsAsync(client.Id, session.Data.Id, new UpsertWorkoutSetLogsRequest([new UpsertWorkoutSetLogRequest(null, day.Exercises[0].Id, 1, 8, 50m, null, null)]), CancellationToken.None);
        Assert.False(blocked.Succeeded);
    }

    [Fact]
    public async Task BulkAdd_SkipsDuplicates_AndEnforcesMax()
    {
        var (svc, _, db) = Create();
        var r1 = await svc.BulkCreateExercisesAsync(new BulkCreateExercisesRequest(["Bench", "bench", "Squat", " "], MuscleGroup.Chest), CancellationToken.None);
        Assert.True(r1.Succeeded);
        Assert.Equal(2, r1.Data!.CreatedCount);
        Assert.Equal(2, r1.Data.SkippedCount);

        var tooMany = Enumerable.Range(1, 101).Select(i => "Ex" + i).ToList();
        var r2 = await svc.BulkCreateExercisesAsync(new BulkCreateExercisesRequest(tooMany, MuscleGroup.Other), CancellationToken.None);
        Assert.False(r2.Succeeded);
    }

    [Fact]
    public async Task ExerciseName_UniqueAmongActiveOnly()
    {
        var (svc, _, db) = Create();
        var a = await svc.CreateExerciseAsync(new CreateExerciseRequest("Bench Press", MuscleGroup.Chest, null, null, null), CancellationToken.None);
        Assert.True(a.Succeeded);
        var dup = await svc.CreateExerciseAsync(new CreateExerciseRequest("bench press", MuscleGroup.Chest, null, null, null), CancellationToken.None);
        Assert.False(dup.Succeeded);

        await svc.SetExerciseActiveAsync(a.Data!.Id, false, CancellationToken.None);
        var reuse = await svc.CreateExerciseAsync(new CreateExerciseRequest("Bench Press", MuscleGroup.Chest, null, null, null), CancellationToken.None);
        Assert.True(reuse.Succeeded);
    }

    [Fact]
    public async Task ClientA_CannotAccessClientB_SessionOrProgress()
    {
        var (svc, clock, db) = Create();
        var a = AddClient(db, "A", "a@test.com");
        var b = AddClient(db, "B", "b@test.com");
        var ex = AddExercise(db);
        var assigned = await svc.AssignPlanToClientAsync(a.Id, new AssignWorkoutPlanRequest(null, "P1", null, null, new DateOnly(2026,12,1), null, WorkoutPlanStatus.Active, [Day("D1", Weekday.Monday, Ex(ex.Id, ex.Name))]), CancellationToken.None);
        var day = assigned.Data!.Days[0];
        clock.Today = new DateOnly(2026, 12, 22);
        var session = await svc.StartMySessionAsync(a.Id, new StartWorkoutSessionRequest(day.Id, new DateOnly(2026,12,22)), CancellationToken.None);
        await svc.UpsertMySessionSetsAsync(a.Id, session.Data!.Id, new UpsertWorkoutSetLogsRequest([new UpsertWorkoutSetLogRequest(null, day.Exercises[0].Id, 1, 5, 100m, null, null)]), CancellationToken.None);

        var bHistory = await svc.GetMyHistoryAsync(b.Id, 1, 20, CancellationToken.None);
        Assert.Empty(bHistory.Items);
        var bProgress = await svc.GetMyExerciseProgressAsync(b.Id, ex.Name, CancellationToken.None);
        Assert.Empty(bProgress.Data!.Points);
        var bUpsert = await svc.UpsertMySessionSetsAsync(b.Id, session.Data.Id, new UpsertWorkoutSetLogsRequest([new UpsertWorkoutSetLogRequest(null, day.Exercises[0].Id, 1, 1, 1m, null, null)]), CancellationToken.None);
        Assert.False(bUpsert.Succeeded);
    }
    [Fact]
    public async Task EgyptMidnightBoundary_UsesClockToday()
    {
        var (svc, clock, db) = Create();
        var client = AddClient(db);
        var ex = AddExercise(db);
        await svc.AssignPlanToClientAsync(client.Id, new AssignWorkoutPlanRequest(null, "P1", null, null, new DateOnly(2026,12,1), null, WorkoutPlanStatus.Active,
            [new UpsertPlanDayRequest(null,0,"Mon", Weekday.Monday, null, [Ex(ex.Id, ex.Name)]),
             new UpsertPlanDayRequest(null,1,"Tue", Weekday.Tuesday, null, [Ex(ex.Id, ex.Name)])]), CancellationToken.None);

        // Egypt Monday (2026-12-21 is a Monday)
        clock.Today = new DateOnly(2026, 12, 21);
        clock.UtcNow = new DateTime(2026, 12, 21, 21, 30, 0, DateTimeKind.Utc);
        var monday = await svc.GetMyTodayWorkoutAsync(client.Id, CancellationToken.None);
        Assert.Equal(Weekday.Monday, monday.Data!.Weekday);
        Assert.NotNull(monday.Data.TodayDay);
        Assert.Equal("Mon", monday.Data.TodayDay!.Name);

        // after Egypt midnight => Tuesday (clock.Today is what service uses)
        clock.Today = new DateOnly(2026, 12, 22);
        clock.UtcNow = new DateTime(2026, 12, 21, 22, 5, 0, DateTimeKind.Utc);
        var tuesday = await svc.GetMyTodayWorkoutAsync(client.Id, CancellationToken.None);
        Assert.Equal(Weekday.Tuesday, tuesday.Data!.Weekday);
        Assert.Equal("Tue", tuesday.Data.TodayDay!.Name);
    }
}
