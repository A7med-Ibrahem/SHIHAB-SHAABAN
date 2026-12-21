using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using ShihabShaaban.Application.DTOs.Auth;
using ShihabShaaban.Application.DTOs.Clients;
using ShihabShaaban.Application.Serialization;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Auth;
using ShihabShaaban.Infrastructure.Data;
using ShihabShaaban.Infrastructure.Services;

namespace ShihabShaaban.UnitTests;

public class Phase1ServiceTests
{
    private static AppDbContext CreateDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static PasswordHasherService CreateHasher() =>
        new(Microsoft.Extensions.Logging.Abstractions.NullLogger<PasswordHasherService>.Instance);

    private static JwtTokenService CreateJwt() =>
        new(Options.Create(new JwtOptions
        {
            Issuer = "test-issuer",
            Audience = "test-audience",
            SigningKey = "DEV_ONLY_TEST_SIGNING_KEY_32_CHARS_MIN",
            AccessTokenMinutes = 15,
            RefreshTokenDays = 14
        }));

    private static (AppDbContext Db, User User) CreateClient(bool mustChangePassword = false)
    {
        var db = CreateDb();
        var now = DateTime.UtcNow;
        var user = new User
        {
            Id = Guid.NewGuid(),
            FullName = "Phase One Client",
            Email = "phase1@test.local",
            NormalizedEmail = "PHASE1@TEST.LOCAL",
            PasswordHash = CreateHasher().HashPassword("InitialPass!123"),
            Role = UserRole.Client,
            IsActive = true,
            MustChangePassword = mustChangePassword,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
            ClientProfile = new ClientProfile
            {
                Id = Guid.NewGuid(),
                PhoneNumber = "01000000000",
                DateOfBirth = new DateOnly(1998, 1, 1),
                Gender = "Female",
                CoachNotes = "Coach-only private note",
                CreatedAtUtc = now,
                UpdatedAtUtc = now,
            }
        };
        user.ClientProfile.UserId = user.Id;
        db.Users.Add(user);
        db.SaveChanges();
        return (db, user);
    }

    [Fact]
    public async Task UpdateClientSelfProfileAsync_UpdatesAllowedFields_AndExcludesCoachNotes()
    {
        var (db, user) = CreateClient();
        var service = new ClientManagementService(db, CreateHasher());

        var result = await service.UpdateClientSelfProfileAsync(user.Id, new UpdateClientSelfProfileRequest(
            "  Updated Name  ",
            " 01111111111 ",
            new DateOnly(1999, 2, 3),
            "Male",
            175.5m,
            ClientGoal.MuscleGain,
            " Build strength ",
            ExperienceLevel.Intermediate,
            TrainingLocation.Both,
            4,
            " No known injuries ",
            " 01222222222 ",
            "Emergency Person",
            "01333333333"), CancellationToken.None);

        Assert.True(result.Succeeded);
        Assert.NotNull(result.Profile);
        Assert.Equal("Updated Name", result.Profile!.FullName);
        Assert.Equal("phase1@test.local", result.Profile.Email);
        Assert.Equal(175.5m, result.Profile.HeightCm);
        Assert.Equal(ClientGoal.MuscleGain, result.Profile.PrimaryGoal);
        Assert.Equal(4, result.Profile.TrainingDaysPerWeek);

        var saved = await db.Users.Include(x => x.ClientProfile).SingleAsync(x => x.Id == user.Id);
        Assert.Equal("phase1@test.local", saved.Email);
        Assert.Equal("Coach-only private note", saved.ClientProfile!.CoachNotes);
        Assert.Equal("Build strength", saved.ClientProfile.GoalDetails);

        var json = JsonSerializer.Serialize(result.Profile);
        Assert.DoesNotContain("coachNotes", json, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task UpdateClientSelfProfileAsync_RejectsOutOfRangeAndInvalidEnumValues()
    {
        var (db, user) = CreateClient();
        var service = new ClientManagementService(db, CreateHasher());

        var badHeight = await service.UpdateClientSelfProfileAsync(user.Id, new UpdateClientSelfProfileRequest(
            "Valid Name", null, null, null, 300m, null, null, null, null, null, null, null, null, null), CancellationToken.None);
        Assert.False(badHeight.Succeeded);
        Assert.Equal("validation_error", badHeight.ErrorCode);

        var badDays = await service.UpdateClientSelfProfileAsync(user.Id, new UpdateClientSelfProfileRequest(
            "Valid Name", null, null, null, null, null, null, null, null, 9, null, null, null, null), CancellationToken.None);
        Assert.False(badDays.Succeeded);

        var badGoal = await service.UpdateClientSelfProfileAsync(user.Id, new UpdateClientSelfProfileRequest(
            "Valid Name", null, null, null, null, (ClientGoal)99, null, null, null, null, null, null, null, null), CancellationToken.None);
        Assert.False(badGoal.Succeeded);
    }

    [Fact]
    public async Task GetDashboardAsync_KeepsFiveItemCompletionRuleAfterPhase1()
    {
        var (db, user) = CreateClient();
        var service = new ClientManagementService(db, CreateHasher());

        var dashboard = await service.GetDashboardAsync(user.Id, CancellationToken.None);

        Assert.NotNull(dashboard);
        Assert.Equal(5, dashboard!.ProfileCompletion.TotalCount);
        Assert.All(dashboard.ProfileCompletion.Items, item => Assert.True(item.Completed));
        Assert.Equal(100, dashboard.ProfileCompletion.Percentage);
        var json = JsonSerializer.Serialize(dashboard.Profile);
        Assert.DoesNotContain("coachNotes", json, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task ResetClientPasswordAsync_SetsFlagRevokesAllTokens_AndReturnsPasswordOnce()
    {
        var (db, user) = CreateClient();
        var hasher = CreateHasher();
        var jwt = CreateJwt();
        var now = DateTime.UtcNow;
        db.RefreshTokens.AddRange(
            new RefreshToken { Id = Guid.NewGuid(), UserId = user.Id, TokenHash = jwt.HashToken("token-a"), IssuedAtUtc = now, ExpiresAtUtc = now.AddDays(1) },
            new RefreshToken { Id = Guid.NewGuid(), UserId = user.Id, TokenHash = jwt.HashToken("token-b"), IssuedAtUtc = now, ExpiresAtUtc = now.AddDays(1) });
        await db.SaveChangesAsync();

        var service = new ClientManagementService(db, hasher);
        var result = await service.ResetClientPasswordAsync(user.Id, CancellationToken.None);

        Assert.True(result.Succeeded);
        Assert.False(string.IsNullOrWhiteSpace(result.TemporaryPassword));
        Assert.True(result.TemporaryPassword!.Length >= 8 && result.TemporaryPassword.Length <= 128);
        var saved = await db.Users.Include(x => x.RefreshTokens).SingleAsync(x => x.Id == user.Id);
        Assert.True(saved.MustChangePassword);
        Assert.True(hasher.VerifyPassword(result.TemporaryPassword, saved.PasswordHash));
        Assert.All(saved.RefreshTokens, token => Assert.NotNull(token.RevokedAtUtc));
        Assert.All(saved.RefreshTokens, token => Assert.Equal("password_reset_by_coach", token.RevocationReason));
    }

    [Fact]
    public async Task ChangePasswordAsync_VerifiesCurrentRejectsSameClearsFlagAndKeepsOnlyCurrentToken()
    {
        var (db, user) = CreateClient(mustChangePassword: true);
        var hasher = CreateHasher();
        var jwt = CreateJwt();
        var now = DateTime.UtcNow;
        var currentToken = "current-refresh-token";
        db.RefreshTokens.AddRange(
            new RefreshToken { Id = Guid.NewGuid(), UserId = user.Id, TokenHash = jwt.HashToken(currentToken), IssuedAtUtc = now, ExpiresAtUtc = now.AddDays(1) },
            new RefreshToken { Id = Guid.NewGuid(), UserId = user.Id, TokenHash = jwt.HashToken("other-refresh-token"), IssuedAtUtc = now, ExpiresAtUtc = now.AddDays(1) });
        await db.SaveChangesAsync();

        var auth = new AuthService(db, jwt, hasher, Options.Create(new JwtOptions { RefreshTokenDays = 14 }));

        var wrong = await auth.ChangePasswordAsync(user.Id,
            new ChangePasswordRequest("WrongPass!123", "NewPass!456", currentToken), CancellationToken.None);
        Assert.False(wrong.Succeeded);
        Assert.Equal("invalid_current_password", wrong.ErrorCode);

        var same = await auth.ChangePasswordAsync(user.Id,
            new ChangePasswordRequest("InitialPass!123", "InitialPass!123", currentToken), CancellationToken.None);
        Assert.False(same.Succeeded);
        Assert.Equal("same_password", same.ErrorCode);

        var ok = await auth.ChangePasswordAsync(user.Id,
            new ChangePasswordRequest("InitialPass!123", "NewPass!456", currentToken), CancellationToken.None);
        Assert.True(ok.Succeeded);

        var saved = await db.Users.Include(x => x.RefreshTokens).SingleAsync(x => x.Id == user.Id);
        Assert.False(saved.MustChangePassword);
        Assert.True(hasher.VerifyPassword("NewPass!456", saved.PasswordHash));

        var current = await db.RefreshTokens.SingleAsync(x => x.TokenHash == jwt.HashToken(currentToken));
        var other = await db.RefreshTokens.SingleAsync(x => x.TokenHash == jwt.HashToken("other-refresh-token"));
        Assert.Null(current.RevokedAtUtc);
        Assert.NotNull(other.RevokedAtUtc);
        Assert.Equal("password_changed", other.RevocationReason);
    }

    [Fact]
    public async Task LoginAsync_IncludesMustChangePasswordInAuthUser()
    {
        var (db, user) = CreateClient(mustChangePassword: true);
        var hasher = CreateHasher();
        var auth = new AuthService(db, CreateJwt(), hasher, Options.Create(new JwtOptions { RefreshTokenDays = 14 }));

        var result = await auth.LoginAsync(new LoginRequest("phase1@test.local", "InitialPass!123"), null, CancellationToken.None);

        Assert.True(result.Success);
        Assert.NotNull(result.Response);
        Assert.True(result.Response!.User.MustChangePassword);
    }

    [Fact]
    public void JsonBinding_EmptyOptionalStringsBecomeNull_AndEnumNamesBind()
    {
        var options = ApiJsonOptions.Configure(new JsonSerializerOptions());
        const string json = """
        {
          "fullName": "Json Client",
          "email": "json-client@test.local",
          "temporaryPassword": "TempPass!123",
          "phoneNumber": "",
          "dateOfBirth": "",
          "gender": "",
          "coachNotes": "",
          "heightCm": "",
          "primaryGoal": "",
          "goalDetails": "",
          "experienceLevel": "",
          "trainingLocation": "",
          "trainingDaysPerWeek": "",
          "healthNotes": "",
          "whatsappNumber": "",
          "emergencyContactName": "",
          "emergencyContactPhone": ""
        }
        """;

        var empty = JsonSerializer.Deserialize<CreateClientRequest>(json, options);
        Assert.NotNull(empty);
        Assert.Null(empty!.DateOfBirth);
        Assert.Null(empty.HeightCm);
        Assert.Null(empty.PrimaryGoal);
        Assert.Null(empty.ExperienceLevel);
        Assert.Null(empty.TrainingLocation);
        Assert.Null(empty.TrainingDaysPerWeek);
        Assert.Equal(string.Empty, empty.WhatsAppNumber); // string? stays as empty at binding; service normalizes to null

        var filled = JsonSerializer.Deserialize<CreateClientRequest>(
            json
                .Replace("\"heightCm\": \"\"", "\"heightCm\": 175.5", StringComparison.Ordinal)
                .Replace("\"primaryGoal\": \"\"", "\"primaryGoal\": \"FatLoss\"", StringComparison.Ordinal)
                .Replace("\"experienceLevel\": \"\"", "\"experienceLevel\": \"Advanced\"", StringComparison.Ordinal)
                .Replace("\"trainingLocation\": \"\"", "\"trainingLocation\": \"Both\"", StringComparison.Ordinal)
                .Replace("\"trainingDaysPerWeek\": \"\"", "\"trainingDaysPerWeek\": 5", StringComparison.Ordinal)
                .Replace("\"whatsappNumber\": \"\"", "\"whatsappNumber\": \"01000000001\"", StringComparison.Ordinal),
            options);
        Assert.NotNull(filled);
        Assert.Equal(175.5m, filled!.HeightCm);
        Assert.Equal(ClientGoal.FatLoss, filled.PrimaryGoal);
        Assert.Equal(ExperienceLevel.Advanced, filled.ExperienceLevel);
        Assert.Equal(TrainingLocation.Both, filled.TrainingLocation);
        Assert.Equal(5, filled.TrainingDaysPerWeek);
        Assert.Equal("01000000001", filled.WhatsAppNumber);

        var invalidEnum = json.Replace("\"primaryGoal\": \"\"", "\"primaryGoal\": \"NotARealGoal\"", StringComparison.Ordinal);
        Assert.Throws<JsonException>(() => JsonSerializer.Deserialize<CreateClientRequest>(invalidEnum, options));

        var integerEnum = json.Replace("\"primaryGoal\": \"\"", "\"primaryGoal\": 1", StringComparison.Ordinal);
        Assert.Throws<JsonException>(() => JsonSerializer.Deserialize<CreateClientRequest>(integerEnum, options));
    }

    [Fact]
    public async Task CreateClientAsync_SetsMustChangePassword_AndMapsEveryProfileField()
    {
        var db = CreateDb();
        var service = new ClientManagementService(db, CreateHasher());

        var result = await service.CreateClientAsync(new CreateClientRequest(
            FullName: "  Full Field Client  ",
            Email: "  full-field@test.local  ",
            TemporaryPassword: "TempPass!123",
            PhoneNumber: " 01000000000 ",
            DateOfBirth: new DateOnly(1998, 5, 12),
            Gender: "female",
            CoachNotes: "  private coach note  ",
            HeightCm: 168.5m,
            PrimaryGoal: ClientGoal.FatLoss,
            GoalDetails: " goal details ",
            ExperienceLevel: ExperienceLevel.Beginner,
            TrainingLocation: TrainingLocation.Gym,
            TrainingDaysPerWeek: 3,
            HealthNotes: " no injuries ",
            WhatsAppNumber: " 01000000001 ",
            EmergencyContactName: " Emergency Person ",
            EmergencyContactPhone: " 01000000002 "), CancellationToken.None);

        Assert.True(result.Succeeded, result.ErrorMessage);
        Assert.NotNull(result.Client);

        var saved = await db.Users.Include(x => x.ClientProfile).SingleAsync(x => x.Id == result.Client!.Id);
        Assert.True(saved.MustChangePassword);
        Assert.Equal("Full Field Client", saved.FullName);
        Assert.Equal("FULL-FIELD@TEST.LOCAL", saved.NormalizedEmail);

        var profile = saved.ClientProfile!;
        Assert.Equal("01000000000", profile.PhoneNumber);
        Assert.Equal(new DateOnly(1998, 5, 12), profile.DateOfBirth);
        Assert.Equal("female", profile.Gender);
        Assert.Equal("private coach note", profile.CoachNotes);
        Assert.Equal(168.5m, profile.HeightCm);
        Assert.Equal(ClientGoal.FatLoss, profile.PrimaryGoal);
        Assert.Equal("goal details", profile.GoalDetails);
        Assert.Equal(ExperienceLevel.Beginner, profile.ExperienceLevel);
        Assert.Equal(TrainingLocation.Gym, profile.TrainingLocation);
        Assert.Equal(3, profile.TrainingDaysPerWeek);
        Assert.Equal("no injuries", profile.HealthNotes);
        Assert.Equal("01000000001", profile.WhatsAppNumber);
        Assert.Equal("Emergency Person", profile.EmergencyContactName);
        Assert.Equal("01000000002", profile.EmergencyContactPhone);
    }

    [Fact]
    public async Task UpdateClientSelfProfileAsync_ReturnsFieldErrorsForInvalidValues()
    {
        var (db, user) = CreateClient();
        var service = new ClientManagementService(db, CreateHasher());

        var result = await service.UpdateClientSelfProfileAsync(user.Id, new UpdateClientSelfProfileRequest(
            "Valid Name", null, null, null, 300m, null, null, null, null, 9, null, null, null, null), CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Equal("validation_error", result.ErrorCode);
        Assert.NotNull(result.FieldErrors);
        Assert.True(result.FieldErrors!.ContainsKey("heightCm"));
        Assert.True(result.FieldErrors.ContainsKey("trainingDaysPerWeek"));
    }
}
