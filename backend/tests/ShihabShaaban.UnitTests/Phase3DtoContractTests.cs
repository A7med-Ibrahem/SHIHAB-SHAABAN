using System.Reflection;
using System.Text.Json;
using System.Text.Json.Serialization;
using ShihabShaaban.Application.DTOs.Workouts;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.UnitTests;

public class Phase3DtoContractTests
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    private static string[] Names(Type t)
        => t.GetProperties(BindingFlags.Instance | BindingFlags.Public).Select(p =>
        {
            var attr = p.GetCustomAttribute<JsonPropertyNameAttribute>();
            if (attr != null) return attr.Name;
            var n = p.Name;
            return char.ToLowerInvariant(n[0]) + n.Substring(1);
        }).OrderBy(x => x).ToArray();

    public static IEnumerable<object[]> AllWorkoutDtos()
        => typeof(ExerciseDto).Assembly.GetTypes()
            .Where(t => t.IsPublic && t.Namespace == "ShihabShaaban.Application.DTOs.Workouts")
            .Select(t => new object[] { t });

    [Theory]
    [MemberData(nameof(AllWorkoutDtos))]
    public void WorkoutDto_PropertiesSerializeToExpectedCamelCase(Type dtoType)
    {
        var props = dtoType.GetProperties(BindingFlags.Instance | BindingFlags.Public);
        Assert.NotEmpty(props);
        foreach (var p in props)
        {
            var attr = p.GetCustomAttribute<JsonPropertyNameAttribute>();
            var expected = attr?.Name ?? char.ToLowerInvariant(p.Name[0]) + p.Name.Substring(1);
            // ensure name is camelCase (starts lowercase) unless JsonPropertyName overrides
            Assert.True(char.IsLower(expected[0]) || expected.StartsWith("_"), $"{dtoType.Name}.{p.Name} should serialize as camelCase but got '{expected}'");
        }
    }

    [Fact]
    public void ClientWorkoutPlanViewDto_HasNoCoachNotes_AndHasExpectedShape()
    {
        Assert.Null(typeof(ClientWorkoutPlanViewDto).GetProperty("CoachNotes"));
        var names = Names(typeof(ClientWorkoutPlanViewDto));
        Assert.Contains("id", names);
        Assert.Contains("name", names);
        Assert.Contains("description", names);
        Assert.Contains("status", names);
        Assert.Contains("startDate", names);
        Assert.Contains("endDate", names);
        Assert.Contains("updatedAtUtc", names);
        Assert.Contains("days", names);
    }

    [Fact]
    public void KeyDtos_HaveExpectedJsonNames()
    {
        Assert.Equal(new[]{"createdAtUtc","equipment","id","instructions","isActive","muscleGroup","name","updatedAtUtc","videoUrl"}, Names(typeof(ExerciseDto)));
        Assert.Equal(new[]{"clientEmail","clientFullName","clientUserId","coachNotes","createdAtUtc","days","description","endDate","id","name","sourceTemplateId","startDate","status","updatedAtUtc"}, Names(typeof(ClientWorkoutPlanDto)));
        Assert.Equal(new[]{"clientNotes","completedAtUtc","dayId","dayName","id","planId","sessionDate","setLogs","startedAtUtc","status"}, Names(typeof(ClientWorkoutSessionDto)));
        Assert.Equal(new[]{"clientEmail","clientFullName","clientNotes","clientUserId","completedAtUtc","dayId","dayName","id","planId","planName","sessionDate","setLogs","startedAtUtc","status"}, Names(typeof(WorkoutSessionDto)));
        Assert.Equal(new[]{"createdAtUtc","dayExerciseId","durationSeconds","id","reps","rpe","sessionId","setNumber","updatedAtUtc","weightKg"}, Names(typeof(WorkoutSetLogDto)));
        Assert.Equal(new[]{"hasActivePlan","lastSetValues","plan","today","todayDay","todaySession","weekday"}, Names(typeof(ClientTodayWorkoutDto)));
        Assert.Equal(new[]{"dayExerciseId","durationSeconds","reps","rpe","weightKg"}, Names(typeof(ClientLastSetValueDto)));
        Assert.Equal(new[]{"activePlansCount","clientsWithoutActivePlanCount","sessionsCompletedLast7DaysCount"}, Names(typeof(CoachWorkoutSummaryDto)));
    }

    [Fact]
    public void EnumValues_SerializeAsStrings()
    {
        var dto = new ExerciseDto(Guid.Empty, "Push Up", MuscleGroup.Chest, null, null, "https://x.test/v", true, DateTime.UtcNow, DateTime.UtcNow);
        var json = JsonSerializer.Serialize(dto, JsonOptions);
        using var doc = JsonDocument.Parse(json);
        Assert.Equal("Chest", doc.RootElement.GetProperty("muscleGroup").GetString());
    }
}

