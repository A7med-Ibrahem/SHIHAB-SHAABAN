namespace ShihabShaaban.Application.Interfaces;

/// <summary>
/// Shared result for password flows. TemporaryPassword is populated only once by
/// a coach reset and is never persisted in plain text or written to logs.
/// </summary>
public record PasswordOperationResult(
    bool Succeeded,
    string? TemporaryPassword = null,
    string? ErrorCode = null,
    string? ErrorMessage = null);
