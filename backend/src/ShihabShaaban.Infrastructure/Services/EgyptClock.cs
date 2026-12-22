using ShihabShaaban.Application.Interfaces;

namespace ShihabShaaban.Infrastructure.Services;

public sealed class EgyptClock : IEgyptClock
{
    private static readonly TimeZoneInfo EgyptTimeZone = ResolveEgyptTimeZone();

    public DateTime UtcNow => DateTime.UtcNow;

    public DateOnly Today => DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(UtcNow, EgyptTimeZone));

    private static TimeZoneInfo ResolveEgyptTimeZone()
    {
        foreach (var id in new[] { "Africa/Cairo", "Egypt Standard Time" })
        {
            try
            {
                return TimeZoneInfo.FindSystemTimeZoneById(id);
            }
            catch (TimeZoneNotFoundException)
            {
            }
            catch (InvalidTimeZoneException)
            {
            }
        }

        // Fallback: Egypt is UTC+2/+3 historically, but if the zone is missing we prefer
        // a deterministic UTC+2 offset over throwing so the app still starts. This should
        // not happen on supported Windows/Linux hosts.
        return TimeZoneInfo.CreateCustomTimeZone("EgyptFallback", TimeSpan.FromHours(2), "Egypt", "Egypt");
    }
}
