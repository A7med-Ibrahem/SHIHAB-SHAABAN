SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE TABLE [Exercises] (
        [Id] uniqueidentifier NOT NULL,
        [Name] nvarchar(200) NOT NULL,
        [MuscleGroup] nvarchar(30) NOT NULL,
        [Equipment] nvarchar(100) NULL,
        [Instructions] nvarchar(4000) NULL,
        [VideoUrl] nvarchar(500) NULL,
        [IsActive] bit NOT NULL,
        [CreatedAtUtc] datetime2 NOT NULL,
        [UpdatedAtUtc] datetime2 NOT NULL,
        CONSTRAINT [PK_Exercises] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_Exercises_MuscleGroup] CHECK (MuscleGroup IN ('Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Forearms', 'Quadriceps', 'Hamstrings', 'Glutes', 'Calves', 'Core', 'FullBody', 'Cardio', 'Other'))
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE TABLE [WorkoutTemplates] (
        [Id] uniqueidentifier NOT NULL,
        [Name] nvarchar(200) NOT NULL,
        [Description] nvarchar(1000) NULL,
        [IsActive] bit NOT NULL,
        [CreatedAtUtc] datetime2 NOT NULL,
        [UpdatedAtUtc] datetime2 NOT NULL,
        CONSTRAINT [PK_WorkoutTemplates] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE TABLE [ClientWorkoutPlans] (
        [Id] uniqueidentifier NOT NULL,
        [ClientUserId] uniqueidentifier NOT NULL,
        [SourceTemplateId] uniqueidentifier NULL,
        [Name] nvarchar(200) NOT NULL,
        [Description] nvarchar(1000) NULL,
        [CoachNotes] nvarchar(2000) NULL,
        [Status] nvarchar(20) NOT NULL,
        [StartDate] date NOT NULL,
        [EndDate] date NULL,
        [CreatedAtUtc] datetime2 NOT NULL,
        [UpdatedAtUtc] datetime2 NOT NULL,
        CONSTRAINT [PK_ClientWorkoutPlans] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_ClientWorkoutPlans_EndDate] CHECK (EndDate IS NULL OR EndDate >= StartDate),
        CONSTRAINT [CK_ClientWorkoutPlans_Status] CHECK (Status IN ('Active', 'Completed', 'Archived')),
        CONSTRAINT [FK_ClientWorkoutPlans_Users_ClientUserId] FOREIGN KEY ([ClientUserId]) REFERENCES [Users] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_ClientWorkoutPlans_WorkoutTemplates_SourceTemplateId] FOREIGN KEY ([SourceTemplateId]) REFERENCES [WorkoutTemplates] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE TABLE [WorkoutTemplateDays] (
        [Id] uniqueidentifier NOT NULL,
        [TemplateId] uniqueidentifier NOT NULL,
        [Order] int NOT NULL,
        [Name] nvarchar(100) NOT NULL,
        [Notes] nvarchar(1000) NULL,
        CONSTRAINT [PK_WorkoutTemplateDays] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_WorkoutTemplateDays_WorkoutTemplates_TemplateId] FOREIGN KEY ([TemplateId]) REFERENCES [WorkoutTemplates] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE TABLE [ClientWorkoutDays] (
        [Id] uniqueidentifier NOT NULL,
        [PlanId] uniqueidentifier NOT NULL,
        [Order] int NOT NULL,
        [Name] nvarchar(100) NOT NULL,
        [Weekday] nvarchar(20) NULL,
        [Notes] nvarchar(1000) NULL,
        [IsRemoved] bit NOT NULL,
        [RemovedAtUtc] datetime2 NULL,
        CONSTRAINT [PK_ClientWorkoutDays] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_ClientWorkoutDays_Weekday] CHECK (Weekday IS NULL OR Weekday IN ('Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday')),
        CONSTRAINT [FK_ClientWorkoutDays_ClientWorkoutPlans_PlanId] FOREIGN KEY ([PlanId]) REFERENCES [ClientWorkoutPlans] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE TABLE [WorkoutTemplateDayExercises] (
        [Id] uniqueidentifier NOT NULL,
        [DayId] uniqueidentifier NOT NULL,
        [Order] int NOT NULL,
        [ExerciseId] uniqueidentifier NULL,
        [ExerciseName] nvarchar(200) NOT NULL,
        [Sets] int NOT NULL,
        [RepsMin] int NULL,
        [RepsMax] int NULL,
        [DurationSeconds] int NULL,
        [RestSeconds] int NULL,
        [TargetRpe] int NULL,
        [Tempo] nvarchar(20) NULL,
        [SupersetGroup] nvarchar(5) NULL,
        [Notes] nvarchar(1000) NULL,
        CONSTRAINT [PK_WorkoutTemplateDayExercises] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_WorkoutTemplateDayExercises_DurationSeconds] CHECK (DurationSeconds IS NULL OR (DurationSeconds >= 5 AND DurationSeconds <= 3600)),
        CONSTRAINT [CK_WorkoutTemplateDayExercises_RepsMax] CHECK (RepsMax IS NULL OR (RepsMax >= 1 AND RepsMax <= 200)),
        CONSTRAINT [CK_WorkoutTemplateDayExercises_RepsMin] CHECK (RepsMin IS NULL OR (RepsMin >= 1 AND RepsMin <= 200)),
        CONSTRAINT [CK_WorkoutTemplateDayExercises_RepsOrDuration] CHECK (RepsMin IS NOT NULL OR DurationSeconds IS NOT NULL),
        CONSTRAINT [CK_WorkoutTemplateDayExercises_RepsRange] CHECK ((RepsMin IS NULL AND RepsMax IS NULL) OR (RepsMin IS NOT NULL AND (RepsMax IS NULL OR RepsMax >= RepsMin))),
        CONSTRAINT [CK_WorkoutTemplateDayExercises_RestSeconds] CHECK (RestSeconds IS NULL OR (RestSeconds >= 0 AND RestSeconds <= 900)),
        CONSTRAINT [CK_WorkoutTemplateDayExercises_Sets] CHECK (Sets >= 1 AND Sets <= 20),
        CONSTRAINT [CK_WorkoutTemplateDayExercises_TargetRpe] CHECK (TargetRpe IS NULL OR (TargetRpe >= 1 AND TargetRpe <= 10)),
        CONSTRAINT [FK_WorkoutTemplateDayExercises_Exercises_ExerciseId] FOREIGN KEY ([ExerciseId]) REFERENCES [Exercises] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_WorkoutTemplateDayExercises_WorkoutTemplateDays_DayId] FOREIGN KEY ([DayId]) REFERENCES [WorkoutTemplateDays] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE TABLE [ClientWorkoutDayExercises] (
        [Id] uniqueidentifier NOT NULL,
        [DayId] uniqueidentifier NOT NULL,
        [Order] int NOT NULL,
        [ExerciseId] uniqueidentifier NULL,
        [ExerciseName] nvarchar(200) NOT NULL,
        [Sets] int NOT NULL,
        [RepsMin] int NULL,
        [RepsMax] int NULL,
        [DurationSeconds] int NULL,
        [RestSeconds] int NULL,
        [TargetRpe] int NULL,
        [Tempo] nvarchar(20) NULL,
        [SupersetGroup] nvarchar(5) NULL,
        [Notes] nvarchar(1000) NULL,
        [IsRemoved] bit NOT NULL,
        [RemovedAtUtc] datetime2 NULL,
        CONSTRAINT [PK_ClientWorkoutDayExercises] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_ClientWorkoutDayExercises_DurationSeconds] CHECK (DurationSeconds IS NULL OR (DurationSeconds >= 5 AND DurationSeconds <= 3600)),
        CONSTRAINT [CK_ClientWorkoutDayExercises_RepsMax] CHECK (RepsMax IS NULL OR (RepsMax >= 1 AND RepsMax <= 200)),
        CONSTRAINT [CK_ClientWorkoutDayExercises_RepsMin] CHECK (RepsMin IS NULL OR (RepsMin >= 1 AND RepsMin <= 200)),
        CONSTRAINT [CK_ClientWorkoutDayExercises_RepsOrDuration] CHECK (RepsMin IS NOT NULL OR DurationSeconds IS NOT NULL),
        CONSTRAINT [CK_ClientWorkoutDayExercises_RepsRange] CHECK ((RepsMin IS NULL AND RepsMax IS NULL) OR (RepsMin IS NOT NULL AND (RepsMax IS NULL OR RepsMax >= RepsMin))),
        CONSTRAINT [CK_ClientWorkoutDayExercises_RestSeconds] CHECK (RestSeconds IS NULL OR (RestSeconds >= 0 AND RestSeconds <= 900)),
        CONSTRAINT [CK_ClientWorkoutDayExercises_Sets] CHECK (Sets >= 1 AND Sets <= 20),
        CONSTRAINT [CK_ClientWorkoutDayExercises_TargetRpe] CHECK (TargetRpe IS NULL OR (TargetRpe >= 1 AND TargetRpe <= 10)),
        CONSTRAINT [FK_ClientWorkoutDayExercises_ClientWorkoutDays_DayId] FOREIGN KEY ([DayId]) REFERENCES [ClientWorkoutDays] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_ClientWorkoutDayExercises_Exercises_ExerciseId] FOREIGN KEY ([ExerciseId]) REFERENCES [Exercises] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE TABLE [WorkoutSessions] (
        [Id] uniqueidentifier NOT NULL,
        [ClientUserId] uniqueidentifier NOT NULL,
        [PlanId] uniqueidentifier NOT NULL,
        [DayId] uniqueidentifier NOT NULL,
        [SessionDate] date NOT NULL,
        [Status] nvarchar(20) NOT NULL,
        [ClientNotes] nvarchar(1000) NULL,
        [StartedAtUtc] datetime2 NOT NULL,
        [CompletedAtUtc] datetime2 NULL,
        CONSTRAINT [PK_WorkoutSessions] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_WorkoutSessions_Status] CHECK (Status IN ('InProgress', 'Completed')),
        CONSTRAINT [FK_WorkoutSessions_ClientWorkoutDays_DayId] FOREIGN KEY ([DayId]) REFERENCES [ClientWorkoutDays] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_WorkoutSessions_ClientWorkoutPlans_PlanId] FOREIGN KEY ([PlanId]) REFERENCES [ClientWorkoutPlans] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_WorkoutSessions_Users_ClientUserId] FOREIGN KEY ([ClientUserId]) REFERENCES [Users] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE TABLE [WorkoutSetLogs] (
        [Id] uniqueidentifier NOT NULL,
        [SessionId] uniqueidentifier NOT NULL,
        [DayExerciseId] uniqueidentifier NOT NULL,
        [SetNumber] int NOT NULL,
        [Reps] int NULL,
        [WeightKg] decimal(6,2) NULL,
        [DurationSeconds] int NULL,
        [Rpe] int NULL,
        [CreatedAtUtc] datetime2 NOT NULL,
        [UpdatedAtUtc] datetime2 NOT NULL,
        CONSTRAINT [PK_WorkoutSetLogs] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_WorkoutSetLogs_DurationSeconds] CHECK (DurationSeconds IS NULL OR (DurationSeconds >= 5 AND DurationSeconds <= 3600)),
        CONSTRAINT [CK_WorkoutSetLogs_Reps] CHECK (Reps IS NULL OR (Reps >= 0 AND Reps <= 500)),
        CONSTRAINT [CK_WorkoutSetLogs_Rpe] CHECK (Rpe IS NULL OR (Rpe >= 1 AND Rpe <= 10)),
        CONSTRAINT [CK_WorkoutSetLogs_SetNumber] CHECK (SetNumber >= 1 AND SetNumber <= 30),
        CONSTRAINT [CK_WorkoutSetLogs_WeightKg] CHECK (WeightKg IS NULL OR (WeightKg >= 0 AND WeightKg <= 1000)),
        CONSTRAINT [FK_WorkoutSetLogs_ClientWorkoutDayExercises_DayExerciseId] FOREIGN KEY ([DayExerciseId]) REFERENCES [ClientWorkoutDayExercises] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_WorkoutSetLogs_WorkoutSessions_SessionId] FOREIGN KEY ([SessionId]) REFERENCES [WorkoutSessions] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_ClientWorkoutDayExercises_DayId_Order] ON [ClientWorkoutDayExercises] ([DayId], [Order]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_ClientWorkoutDayExercises_ExerciseId] ON [ClientWorkoutDayExercises] ([ExerciseId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_ClientWorkoutDays_PlanId_Order] ON [ClientWorkoutDays] ([PlanId], [Order]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [IX_ClientWorkoutPlans_ClientUserId_Active] ON [ClientWorkoutPlans] ([ClientUserId]) WHERE [Status] = ''Active''');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_ClientWorkoutPlans_ClientUserId_Status] ON [ClientWorkoutPlans] ([ClientUserId], [Status]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_ClientWorkoutPlans_SourceTemplateId] ON [ClientWorkoutPlans] ([SourceTemplateId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_Exercises_IsActive] ON [Exercises] ([IsActive]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_Exercises_MuscleGroup] ON [Exercises] ([MuscleGroup]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [IX_Exercises_Name_Active] ON [Exercises] ([Name]) WHERE [IsActive] = 1');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE UNIQUE INDEX [IX_WorkoutSessions_ClientUserId_DayId_SessionDate] ON [WorkoutSessions] ([ClientUserId], [DayId], [SessionDate]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_WorkoutSessions_ClientUserId_SessionDate] ON [WorkoutSessions] ([ClientUserId], [SessionDate]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_WorkoutSessions_DayId] ON [WorkoutSessions] ([DayId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_WorkoutSessions_PlanId] ON [WorkoutSessions] ([PlanId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_WorkoutSetLogs_DayExerciseId] ON [WorkoutSetLogs] ([DayExerciseId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_WorkoutSetLogs_SessionId] ON [WorkoutSetLogs] ([SessionId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE UNIQUE INDEX [IX_WorkoutSetLogs_SessionId_DayExerciseId_SetNumber] ON [WorkoutSetLogs] ([SessionId], [DayExerciseId], [SetNumber]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_WorkoutTemplateDayExercises_DayId_Order] ON [WorkoutTemplateDayExercises] ([DayId], [Order]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_WorkoutTemplateDayExercises_ExerciseId] ON [WorkoutTemplateDayExercises] ([ExerciseId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_WorkoutTemplateDays_TemplateId_Order] ON [WorkoutTemplateDays] ([TemplateId], [Order]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_WorkoutTemplates_IsActive] ON [WorkoutTemplates] ([IsActive]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    CREATE INDEX [IX_WorkoutTemplates_Name] ON [WorkoutTemplates] ([Name]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261222070159_Phase3WorkoutLibraryAndPlans', N'10.0.5');
END;

COMMIT;
