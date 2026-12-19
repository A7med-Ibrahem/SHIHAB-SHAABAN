using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using ShihabShaaban.Domain.Entities;
using AppPasswordHasher = ShihabShaaban.Application.Interfaces.IPasswordHasher;

namespace ShihabShaaban.Infrastructure.Auth;

public class PasswordHasherService(ILogger<PasswordHasherService> logger) : AppPasswordHasher
{
    private readonly PasswordHasher<User> _hasher = new();

    public string HashPassword(string password)
    {
        return _hasher.HashPassword(new User(), password);
    }

    public bool VerifyPassword(string password, string passwordHash)
    {
        try
        {
            var result = _hasher.VerifyHashedPassword(new User(), passwordHash, password);
            return result is PasswordVerificationResult.Success or PasswordVerificationResult.SuccessRehashNeeded;
        }
        catch (Exception ex) when (ex is FormatException or ArgumentException)
        {
            // Invalid/corrupted stored hash must never crash login. Do not log the hash.
            logger.LogWarning(ex, "Password verification failed because the stored password hash format is invalid.");
            return false;
        }
    }
}
