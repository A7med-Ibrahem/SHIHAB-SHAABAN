SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE TABLE [SubscriptionPlans] (
        [Id] uniqueidentifier NOT NULL,
        [Name] nvarchar(200) NOT NULL,
        [Description] nvarchar(1000) NULL,
        [DefaultDurationDays] int NULL,
        [IsActive] bit NOT NULL,
        [CreatedAtUtc] datetime2 NOT NULL,
        [UpdatedAtUtc] datetime2 NOT NULL,
        CONSTRAINT [PK_SubscriptionPlans] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_SubscriptionPlans_DefaultDurationDays] CHECK (DefaultDurationDays IS NULL OR (DefaultDurationDays >= 1 AND DefaultDurationDays <= 1100))
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE TABLE [Subscriptions] (
        [Id] uniqueidentifier NOT NULL,
        [ClientUserId] uniqueidentifier NOT NULL,
        [PlanId] uniqueidentifier NULL,
        [PlanName] nvarchar(200) NOT NULL,
        [StartDate] date NOT NULL,
        [EndDate] date NOT NULL,
        [PriceEgp] decimal(18,2) NULL,
        [Status] nvarchar(20) NOT NULL,
        [PausedOn] date NULL,
        [Notes] nvarchar(2000) NULL,
        [CreatedAtUtc] datetime2 NOT NULL,
        [UpdatedAtUtc] datetime2 NOT NULL,
        CONSTRAINT [PK_Subscriptions] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_Subscriptions_EndDate] CHECK (EndDate >= StartDate),
        CONSTRAINT [CK_Subscriptions_PriceEgp] CHECK (PriceEgp IS NULL OR PriceEgp >= 0),
        CONSTRAINT [CK_Subscriptions_Status] CHECK (Status IN ('Active', 'Paused', 'Cancelled')),
        CONSTRAINT [FK_Subscriptions_SubscriptionPlans_PlanId] FOREIGN KEY ([PlanId]) REFERENCES [SubscriptionPlans] ([Id]) ON DELETE SET NULL,
        CONSTRAINT [FK_Subscriptions_Users_ClientUserId] FOREIGN KEY ([ClientUserId]) REFERENCES [Users] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE TABLE [Payments] (
        [Id] uniqueidentifier NOT NULL,
        [SubscriptionId] uniqueidentifier NOT NULL,
        [ClientUserId] uniqueidentifier NOT NULL,
        [AmountEgp] decimal(18,2) NOT NULL,
        [PaidOn] date NOT NULL,
        [Method] nvarchar(30) NOT NULL,
        [Reference] nvarchar(100) NULL,
        [Notes] nvarchar(1000) NULL,
        [IsVoided] bit NOT NULL,
        [VoidReason] nvarchar(500) NULL,
        [VoidedAtUtc] datetime2 NULL,
        [CreatedAtUtc] datetime2 NOT NULL,
        CONSTRAINT [PK_Payments] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_Payments_AmountEgp] CHECK (AmountEgp > 0),
        CONSTRAINT [CK_Payments_Method] CHECK (Method IN ('Cash', 'InstaPay', 'VodafoneCash', 'BankTransfer', 'Other')),
        CONSTRAINT [FK_Payments_Subscriptions_SubscriptionId] FOREIGN KEY ([SubscriptionId]) REFERENCES [Subscriptions] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_Payments_Users_ClientUserId] FOREIGN KEY ([ClientUserId]) REFERENCES [Users] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE INDEX [IX_Payments_ClientUserId] ON [Payments] ([ClientUserId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE INDEX [IX_Payments_PaidOn] ON [Payments] ([PaidOn]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE INDEX [IX_Payments_SubscriptionId] ON [Payments] ([SubscriptionId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE INDEX [IX_SubscriptionPlans_IsActive] ON [SubscriptionPlans] ([IsActive]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE INDEX [IX_SubscriptionPlans_Name] ON [SubscriptionPlans] ([Name]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE INDEX [IX_Subscriptions_ClientUserId] ON [Subscriptions] ([ClientUserId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE INDEX [IX_Subscriptions_ClientUserId_Status] ON [Subscriptions] ([ClientUserId], [Status]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE INDEX [IX_Subscriptions_EndDate] ON [Subscriptions] ([EndDate]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE INDEX [IX_Subscriptions_PlanId] ON [Subscriptions] ([PlanId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    CREATE INDEX [IX_Subscriptions_Status] ON [Subscriptions] ([Status]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261221080410_Phase2SubscriptionsAndPayments'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261221080410_Phase2SubscriptionsAndPayments', N'10.0.5');
END;

COMMIT;
