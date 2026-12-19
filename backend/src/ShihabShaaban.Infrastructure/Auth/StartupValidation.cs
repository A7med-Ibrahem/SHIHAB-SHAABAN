using System.Text;
using ShihabShaaban.Infrastructure.Auth;

namespace ShihabShaaban.Infrastructure.Auth;

public static class StartupValidation
{
    public const string DbPasswordPlaceholder = "PUT_DB_PASSWORD_HERE";

    public static void ValidateJwtOptions(JwtOptions jwtOptions)
    {
        if (string.IsNullOrWhiteSpace(jwtOptions.Issuer) || string.IsNullOrWhiteSpace(jwtOptions.Audience))
        {
            throw new InvalidOperationException(
                "JWT configuration is invalid. Configure Jwt:Issuer and Jwt:Audience (hosting variables Jwt__Issuer and Jwt__Audience).");
        }

        if (string.IsNullOrWhiteSpace(jwtOptions.SigningKey))
        {
            throw new InvalidOperationException(
                "JWT signing key is missing. Set the hosting environment variable Jwt__SigningKey (or Jwt:SigningKey in the server-only appsettings.Production.json) to a secure random value of at least 32 UTF-8 bytes.");
        }

        if (Encoding.UTF8.GetByteCount(jwtOptions.SigningKey) < 32)
        {
            throw new InvalidOperationException(
                "JWT signing key is invalid. Jwt__SigningKey (or Jwt:SigningKey) must contain at least 32 UTF-8 bytes (256 bits) for HS256.");
        }

        if (jwtOptions.AccessTokenMinutes <= 0 || jwtOptions.RefreshTokenDays <= 0)
        {
            throw new InvalidOperationException(
                "JWT lifetime configuration is invalid. Jwt:AccessTokenMinutes and Jwt:RefreshTokenDays must be greater than zero.");
        }
    }

    public static void ValidateProductionSecrets(string environmentName, string? connectionString)
    {
        if (!string.Equals(environmentName, "Production", StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        if (!string.IsNullOrWhiteSpace(connectionString) &&
            connectionString.Contains(DbPasswordPlaceholder, StringComparison.Ordinal))
        {
            throw new InvalidOperationException(
                "Production database password is not configured. Replace PUT_DB_PASSWORD_HERE in appsettings.Production.json with the real database password. " +
                "حط باسورد الداتا بيز في appsettings.Production.json");
        }
    }
}


