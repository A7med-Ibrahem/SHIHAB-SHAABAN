IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    CREATE TABLE [ContactMessages] (
        [Id] uniqueidentifier NOT NULL,
        [FullName] nvarchar(200) NOT NULL,
        [Email] nvarchar(256) NOT NULL,
        [PhoneNumber] nvarchar(30) NULL,
        [Subject] nvarchar(200) NOT NULL,
        [Message] nvarchar(4000) NOT NULL,
        [Status] nvarchar(30) NOT NULL,
        [CreatedAtUtc] datetime2 NOT NULL,
        [UpdatedAtUtc] datetime2 NOT NULL,
        CONSTRAINT [PK_ContactMessages] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    CREATE TABLE [Users] (
        [Id] uniqueidentifier NOT NULL,
        [FullName] nvarchar(200) NOT NULL,
        [Email] nvarchar(256) NOT NULL,
        [NormalizedEmail] nvarchar(256) NOT NULL,
        [PasswordHash] nvarchar(500) NOT NULL,
        [Role] nvarchar(20) NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAtUtc] datetime2 NOT NULL,
        [UpdatedAtUtc] datetime2 NOT NULL,
        [LastLoginAtUtc] datetime2 NULL,
        CONSTRAINT [PK_Users] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    CREATE TABLE [ClientProfiles] (
        [Id] uniqueidentifier NOT NULL,
        [UserId] uniqueidentifier NOT NULL,
        [PhoneNumber] nvarchar(30) NULL,
        [DateOfBirth] date NULL,
        [Gender] nvarchar(30) NULL,
        [CoachNotes] nvarchar(4000) NULL,
        [CreatedAtUtc] datetime2 NOT NULL,
        [UpdatedAtUtc] datetime2 NOT NULL,
        CONSTRAINT [PK_ClientProfiles] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_ClientProfiles_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    CREATE TABLE [RefreshTokens] (
        [Id] uniqueidentifier NOT NULL,
        [UserId] uniqueidentifier NOT NULL,
        [TokenHash] nvarchar(256) NOT NULL,
        [IssuedAtUtc] datetime2 NOT NULL,
        [ExpiresAtUtc] datetime2 NOT NULL,
        [RevokedAtUtc] datetime2 NULL,
        [ReplacedByTokenHash] nvarchar(256) NULL,
        [RevocationReason] nvarchar(200) NULL,
        CONSTRAINT [PK_RefreshTokens] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_RefreshTokens_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_ClientProfiles_UserId] ON [ClientProfiles] ([UserId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_ContactMessages_CreatedAtUtc] ON [ContactMessages] ([CreatedAtUtc]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_ContactMessages_Status] ON [ContactMessages] ([Status]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_RefreshTokens_ExpiresAtUtc] ON [RefreshTokens] ([ExpiresAtUtc]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_RefreshTokens_TokenHash] ON [RefreshTokens] ([TokenHash]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_RefreshTokens_UserId] ON [RefreshTokens] ([UserId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Users_NormalizedEmail] ON [Users] ([NormalizedEmail]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Users_Role] ON [Users] ([Role]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214140425_InitialCreate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261214140425_InitialCreate', N'10.0.5');
END;

COMMIT;
GO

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
GO

