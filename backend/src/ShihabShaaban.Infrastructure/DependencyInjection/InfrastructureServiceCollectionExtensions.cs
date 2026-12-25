using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Infrastructure.Auth;
using ShihabShaaban.Infrastructure.Data;
using ShihabShaaban.Infrastructure.Services;

namespace ShihabShaaban.Infrastructure.DependencyInjection;

public static class InfrastructureServiceCollectionExtensions
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
        }

        services.AddDbContext<AppDbContext>(options => options.UseSqlServer(connectionString));

        services.Configure<JwtOptions>(configuration.GetSection(JwtOptions.SectionName));
        services.AddScoped<IJwtTokenService, JwtTokenService>();
        services.AddScoped<IPasswordHasher, PasswordHasherService>();
        services.AddScoped<DevelopmentAccountSeeder>();
        services.AddSingleton<IEgyptClock, EgyptClock>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IContactMessageService, ContactMessageService>();
        services.AddScoped<IClientManagementService, ClientManagementService>();
        services.AddScoped<ISubscriptionService, SubscriptionService>();
        services.AddScoped<IWorkoutService, WorkoutService>();

        return services;
    }
}
