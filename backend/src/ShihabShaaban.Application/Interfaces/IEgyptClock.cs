namespace ShihabShaaban.Application.Interfaces;

public interface IEgyptClock
{
    DateTime UtcNow { get; }
    DateOnly Today { get; }
}
