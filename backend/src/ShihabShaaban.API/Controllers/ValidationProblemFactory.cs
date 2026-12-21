using Microsoft.AspNetCore.Mvc;

namespace ShihabShaaban.API.Controllers;

internal static class ValidationProblemFactory
{
    /// <summary>
    /// Builds a ProblemDetails response whose errors dictionary is keyed by camelCase
    /// form field names so the UI can place each message beside the correct input.
    /// </summary>
    public static ValidationProblemDetails Create(
        string title,
        string? detail,
        IReadOnlyDictionary<string, string>? fieldErrors = null,
        int status = StatusCodes.Status400BadRequest)
    {
        var errors = new Dictionary<string, string[]>(StringComparer.OrdinalIgnoreCase);
        if (fieldErrors is not null)
        {
            foreach (var (field, message) in fieldErrors)
            {
                if (string.IsNullOrWhiteSpace(field) || string.IsNullOrWhiteSpace(message)) continue;
                errors[field] = [message];
            }
        }

        return new ValidationProblemDetails(errors)
        {
            Title = title,
            Detail = detail,
            Status = status,
        };
    }
}
