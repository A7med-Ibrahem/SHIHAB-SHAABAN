using ShihabShaaban.Domain.Entities;

namespace ShihabShaaban.Application.Interfaces;

public interface IJwtTokenService
{
    (string token, DateTime expiresAtUtc) GenerateAccessToken(User user);
    string GenerateRefreshToken();
    string HashToken(string token);
}
