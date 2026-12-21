SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    ALTER TABLE [Users] ADD [MustChangePassword] bit NOT NULL DEFAULT CAST(0 AS bit);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    ALTER TABLE [ClientProfiles] ADD [EmergencyContactName] nvarchar(200) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    ALTER TABLE [ClientProfiles] ADD [EmergencyContactPhone] nvarchar(30) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    ALTER TABLE [ClientProfiles] ADD [ExperienceLevel] nvarchar(30) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    ALTER TABLE [ClientProfiles] ADD [GoalDetails] nvarchar(1000) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    ALTER TABLE [ClientProfiles] ADD [HealthNotes] nvarchar(2000) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    ALTER TABLE [ClientProfiles] ADD [HeightCm] decimal(5,2) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    ALTER TABLE [ClientProfiles] ADD [PrimaryGoal] nvarchar(30) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    ALTER TABLE [ClientProfiles] ADD [TrainingDaysPerWeek] int NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    ALTER TABLE [ClientProfiles] ADD [TrainingLocation] nvarchar(30) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    ALTER TABLE [ClientProfiles] ADD [WhatsAppNumber] nvarchar(30) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    EXEC(N'ALTER TABLE [ClientProfiles] ADD CONSTRAINT [CK_ClientProfiles_ExperienceLevel] CHECK (ExperienceLevel IS NULL OR ExperienceLevel IN (''Beginner'', ''Intermediate'', ''Advanced''))');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    EXEC(N'ALTER TABLE [ClientProfiles] ADD CONSTRAINT [CK_ClientProfiles_HeightCm] CHECK (HeightCm IS NULL OR (HeightCm >= 100 AND HeightCm <= 250))');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    EXEC(N'ALTER TABLE [ClientProfiles] ADD CONSTRAINT [CK_ClientProfiles_PrimaryGoal] CHECK (PrimaryGoal IS NULL OR PrimaryGoal IN (''FatLoss'', ''MuscleGain'', ''Maintenance'', ''Strength'', ''GeneralFitness'', ''Other''))');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    EXEC(N'ALTER TABLE [ClientProfiles] ADD CONSTRAINT [CK_ClientProfiles_TrainingDaysPerWeek] CHECK (TrainingDaysPerWeek IS NULL OR (TrainingDaysPerWeek >= 1 AND TrainingDaysPerWeek <= 7))');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    EXEC(N'ALTER TABLE [ClientProfiles] ADD CONSTRAINT [CK_ClientProfiles_TrainingLocation] CHECK (TrainingLocation IS NULL OR TrainingLocation IN (''Gym'', ''Home'', ''Both''))');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261220115711_Phase1ClientProfileAndPasswordPolicy'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261220115711_Phase1ClientProfileAndPasswordPolicy', N'10.0.5');
END;

COMMIT;
