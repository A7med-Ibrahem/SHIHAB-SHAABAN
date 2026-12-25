using System.Text.Json;
using System.Text.Json.Serialization;
using ShihabShaaban.Application.DTOs.Workouts;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Services;
using Xunit;

namespace ShihabShaaban.UnitTests;

public class Phase3WorkoutRulesTests
{
    [Theory]
    [InlineData(DayOfWeek.Saturday, Weekday.Saturday)]
    [InlineData(DayOfWeek.Sunday, Weekday.Sunday)]
    [InlineData(DayOfWeek.Monday, Weekday.Monday)]
    [InlineData(DayOfWeek.Tuesday, Weekday.Tuesday)]
    [InlineData(DayOfWeek.Wednesday, Weekday.Wednesday)]
    [InlineData(DayOfWeek.Thursday, Weekday.Thursday)]
    [InlineData(DayOfWeek.Friday, Weekday.Friday)]
    public void ToWeekday_MapsEgyptWeekday(DayOfWeek input, Weekday expected)
    {
        Assert.Equal(expected, WorkoutService.ToWeekday(input));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("https://youtube.com/watch?v=abc")]
    [InlineData("http://example.com/video")]
    public void ValidateVideoUrl_AllowsNullOrHttpHttps(string? url)
    {
        Assert.Null(WorkoutService.ValidateVideoUrl(url));
    }

    [Theory]
    [InlineData("javascript:alert(1)")]
    [InlineData("data:text/html,hello")]
    [InlineData("ftp://example.com/video")]
    [InlineData("/relative/path")]
    [InlineData("not a url")]
    public void ValidateVideoUrl_RejectsUnsafeOrRelativeUrls(string url)
    {
        var error = WorkoutService.ValidateVideoUrl(url);
        Assert.NotNull(error);
    }

    [Fact]
    public void ClientWorkoutPlanViewDto_DoesNotExposeCoachNotes()
    {
        var props = typeof(ClientWorkoutPlanViewDto).GetProperties().Select(x => x.Name).ToList();
        Assert.DoesNotContain("CoachNotes", props);
        Assert.Contains("Name", props);
        Assert.Contains("Days", props);
    }

    [Fact]
    public void WorkoutDtos_JsonPropertyNames_AreStable()
    {
        var dto = new ExerciseDto(Guid.Empty, "Push Up", MuscleGroup.Chest, null, null, "https://x.test/v", true, DateTime.UtcNow, DateTime.UtcNow);
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
        options.Converters.Add(new JsonStringEnumConverter());
        var json = JsonSerializer.Serialize(dto, options);
        using var doc = JsonDocument.Parse(json);
        var root = doc.RootElement;
        Assert.Equal(JsonValueKind.String, root.GetProperty("muscleGroup").ValueKind);
        Assert.Equal("Chest", root.GetProperty("muscleGroup").GetString());
        Assert.True(root.TryGetProperty("videoUrl", out _));
        Assert.True(root.TryGetProperty("isActive", out _));
    }
}
