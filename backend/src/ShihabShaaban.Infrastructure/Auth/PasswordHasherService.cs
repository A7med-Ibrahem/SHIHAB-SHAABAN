using Microsoft.AspNetCore.Identity;
using ShihabShaaban.Domain.Entities;
using AppPasswordHasher = ShihabShaaban.Application.Interfaces.IPasswordHasher;

namespace ShihabShaaban.Infrastructure.Auth;

public class PasswordHasherService : AppPasswordHasher
{
    private readonly PasswordHasher<User> _hasher = new();

    public string HashPassword(string password)
    {
        return _hasher.HashPassword(new User(), password);
    }

    public bool VerifyPassword(string password, string passwordHash)
    {
        var result = _hasher.VerifyHashedPassword(new User(), passwordHash, password);
        return result is PasswordVerificationResult.Success or PasswordVerificationResult.SuccessRehashNeeded;
    }
}
