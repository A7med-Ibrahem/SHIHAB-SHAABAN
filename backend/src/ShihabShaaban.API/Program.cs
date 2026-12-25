using System.Reflection;
using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using ShihabShaaban.Application.Interfaces;
using ShihabShaaban.Application.Serialization;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Auth;
using ShihabShaaban.Infrastructure.Bootstrap;
using ShihabShaaban.Infrastructure.Data;
using ShihabShaaban.Infrastructure.DependencyInjection;

var builder = WebApplication.CreateBuilder(args);

// WebApplication.CreateBuilder loads appsettings.json, appsettings.{Environment}.json,
// user secrets (Development), environment variables, and command-line args by default.
// The hosting variable Jwt__SigningKey maps to configuration key Jwt:SigningKey.
// No production secret is stored in source control.
// Load Production secrets file only in Production. Local Development must keep using appsettings.Development.json / user-secrets.
if (builder.Environment.IsProduction())
{
    builder.Configuration.AddJsonFile("appsettings.Production.json", optional: true, reloadOnChange: false);
}
builder.Configuration.AddEnvironmentVariables();

// Controllers use MVC JsonOptions; minimal APIs use HttpJsonOptions. Both need the same
// converters: string enums (exact names) and empty-string-to-null for optional value types.
builder.Services.AddControllers()
    .AddJsonOptions(options => ApiJsonOptions.Configure(options.JsonSerializerOptions));
builder.Services.ConfigureHttpJsonOptions(options => ApiJsonOptions.Configure(options.SerializerOptions));
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Shihab Shaaban API",
        Version = "v1",
        Description = "Backend API for the Shihab Shaaban fitness platform."
    });

    var jwtScheme = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter the JWT access token."
    };
    options.AddSecurityDefinition("Bearer", jwtScheme);
    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

builder.Services.AddProblemDetails();
builder.Services.AddInfrastructure(builder.Configuration);

var jwtOptions = new JwtOptions();
builder.Configuration.GetSection(JwtOptions.SectionName).Bind(jwtOptions);
StartupValidation.ValidateJwtOptions(jwtOptions);

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtOptions.Issuer,
            ValidAudience = jwtOptions.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.SigningKey)),
            ClockSkew = TimeSpan.FromSeconds(30)
        };

        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = async context =>
            {
                var userIdClaim = context.Principal?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
                    ?? context.Principal?.FindFirst("sub")?.Value;
                if (!Guid.TryParse(userIdClaim, out var userId))
                {
                    context.Fail("Invalid token subject.");
                    return;
                }

                var db = context.HttpContext.RequestServices.GetRequiredService<AppDbContext>();
                var user = await db.Users.AsNoTracking()
                    .Select(x => new { x.Id, x.IsActive })
                    .FirstOrDefaultAsync(x => x.Id == userId);

                if (user is null || !user.IsActive)
                {
                    context.Fail("Account is inactive or not found.");
                }
            }
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("CoachOnly", policy => policy.RequireRole(UserRole.Coach.ToString()));
    options.AddPolicy("ClientOnly", policy => policy.RequireRole(UserRole.Client.ToString()));
});

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
var allowVercelPreview = builder.Configuration.GetValue<bool>("Cors:AllowVercelPreview");
var vercelPreviewPrefix = (builder.Configuration["Cors:VercelPreviewProjectPrefix"] ?? "shihab-shaaban").Trim().ToLowerInvariant();

static bool IsAllowedVercelPreviewOrigin(string origin, string projectPrefix)
{
    if (!Uri.TryCreate(origin, UriKind.Absolute, out var uri)) return false;
    if (!string.Equals(uri.Scheme, Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase)) return false;
    var host = uri.Host.ToLowerInvariant();
    // Allow only preview hostnames that belong to this project (e.g. shihab-shaaban-*.vercel.app).
    return host.EndsWith(".vercel.app", StringComparison.Ordinal) &&
           host.StartsWith(projectPrefix + "-", StringComparison.Ordinal);
}

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        if (allowedOrigins.Length > 0 || allowVercelPreview)
        {
            policy.SetIsOriginAllowed(origin =>
                {
                    if (allowedOrigins.Contains(origin, StringComparer.OrdinalIgnoreCase)) return true;
                    return allowVercelPreview && IsAllowedVercelPreviewOrigin(origin, vercelPreviewPrefix);
                })
                .AllowAnyHeader()
                .AllowAnyMethod();
        }
        else
        {
            // No origins configured: deny cross-origin browser requests by default.
            policy.WithOrigins("https://localhost")
                .AllowAnyHeader()
                .AllowAnyMethod();
        }
    });
});

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("contact-submit", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(10),
                QueueLimit = 0,
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst
            }));
    options.AddPolicy("auth-login", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                // Development-only headroom for repeated local E2E logins from one loopback IP.
                // Production keeps the strict 10 attempts / 10 minutes limit.
                PermitLimit = builder.Environment.IsDevelopment() ? 200 : 10,
                Window = TimeSpan.FromMinutes(10),
                QueueLimit = 0,
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst
            }));
    options.AddPolicy("auth-refresh", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                // Same shared-loopback-IP issue as auth-login during repeated local E2E runs.
                // Production keeps the strict 30 refreshes / 10 minutes limit.
                PermitLimit = builder.Environment.IsDevelopment() ? 600 : 30,
                Window = TimeSpan.FromMinutes(10),
                QueueLimit = 0,
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst
            }));
    options.AddPolicy("auth-logout", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 30,
                Window = TimeSpan.FromMinutes(10),
                QueueLimit = 0,
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst
            }));
    options.AddPolicy("auth-change-password", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 10,
                Window = TimeSpan.FromMinutes(10),
                QueueLimit = 0,
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst
            }));
    options.AddPolicy("coach-reset-password", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 10,
                Window = TimeSpan.FromMinutes(10),
                QueueLimit = 0,
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst
            }));
});

var app = builder.Build();

try
{
    StartupValidation.ValidateProductionSecrets(
        app.Environment.EnvironmentName,
        app.Configuration.GetConnectionString("DefaultConnection"));
}
catch (InvalidOperationException ex)
{
    app.Logger.LogCritical("Startup configuration error: {SettingName} still contains the placeholder password. {Message}",
        "ConnectionStrings:DefaultConnection", ex.Message);
    throw;
}

var exposeErrorDetails = app.Configuration.GetValue<bool>("Diagnostics:ExposeErrorDetails");
app.UseExceptionHandler(errorApp =>
{
    errorApp.Run(async context =>
    {
        var feature = context.Features.Get<IExceptionHandlerFeature>();
        var logger = context.RequestServices.GetRequiredService<ILoggerFactory>().CreateLogger("GlobalException");
        if (feature?.Error is not null)
        {
            logger.LogError(feature.Error, "Unhandled exception");
        }

        // Default: generic detail only. When Diagnostics:ExposeErrorDetails=true (temporary debugging),
        // include exception type + message only (never stack trace, never connection string).
        string detail;
        if (exposeErrorDetails && feature?.Error is not null)
        {
            detail = $"ExceptionType: {feature.Error.GetType().Name}; Message: {feature.Error.Message}";
        }
        else
        {
            detail = app.Environment.IsDevelopment() && feature?.Error is not null
                ? feature.Error.Message
                : "Please try again later.";
        }

        var problem = Results.Problem(
            title: "An unexpected error occurred.",
            statusCode: StatusCodes.Status500InternalServerError,
            detail: detail);
        await problem.ExecuteAsync(context);
    });
});

var swaggerEnabled = app.Configuration.GetValue<bool?>("Swagger:Enabled") ?? app.Environment.IsDevelopment();
if (swaggerEnabled)
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Forwarded headers MUST run before RateLimiter so RemoteIpAddress reflects the real client IP
// when hosted behind a proxy. KnownIPNetworks/Proxies are cleared so the shared host's proxy is trusted.
var forwardedHeadersOptions = new ForwardedHeadersOptions
{
    ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto
};
forwardedHeadersOptions.KnownIPNetworks.Clear();
forwardedHeadersOptions.KnownProxies.Clear();
app.UseForwardedHeaders(forwardedHeadersOptions);

// HTTPS redirect is disabled by default because the current host is HTTP-only; redirecting breaks CORS preflight.
// Enable only when the host has valid HTTPS (set Https:Redirect=true).
if (app.Configuration.GetValue<bool>("Https:Redirect"))
{
    app.UseHttpsRedirection();
}

app.UseCors("Frontend");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

LogStartupConfiguration(app);

if (args.Contains("--migrate"))
{
    await ApplyMigrationsAndSeedAsync(app);
    return;
}

if (args.Contains("--seed-only"))
{
    await SeedOnlyAsync(app);
    return;
}

if (args.Contains("--create-coach"))
{
    await CreateCoachAsync(app);
    return;
}

if (app.Environment.IsDevelopment() && app.Configuration.GetValue<bool>("Database:AutoMigrateOnStartup"))
{
    await ApplyMigrationsAndSeedAsync(app);
}

app.Run();

static void LogStartupConfiguration(WebApplication app)
{
    var logger = app.Services.GetRequiredService<ILoggerFactory>().CreateLogger("Startup");
    var config = app.Configuration;
    var connectionConfigured = !string.IsNullOrWhiteSpace(config.GetConnectionString("DefaultConnection"));
    var jwtIssuerConfigured = !string.IsNullOrWhiteSpace(config["Jwt:Issuer"]);
    var jwtAudienceConfigured = !string.IsNullOrWhiteSpace(config["Jwt:Audience"]);
    var jwtSigningKeyConfigured = !string.IsNullOrWhiteSpace(config["Jwt:SigningKey"]);
    var jwtSigningKeyLengthBytes = string.IsNullOrEmpty(config["Jwt:SigningKey"])
        ? 0
        : Encoding.UTF8.GetByteCount(config["Jwt:SigningKey"]!);
    var corsOriginsCount = config.GetSection("Cors:AllowedOrigins").Get<string[]>()?.Length ?? 0;
    var swaggerEnabled = config.GetValue<bool?>("Swagger:Enabled") ?? app.Environment.IsDevelopment();
    var httpsRedirect = config.GetValue<bool>("Https:Redirect");

    // Names/presence only. NEVER log secret values.
    logger.LogInformation(
        "Startup config (names only): Environment={Environment}, ConnectionStrings:DefaultConnection={ConnectionConfigured}, Jwt:Issuer={JwtIssuerConfigured}, Jwt:Audience={JwtAudienceConfigured}, Jwt:SigningKey={JwtSigningKeyConfigured}, Jwt:SigningKeyLengthBytes={JwtSigningKeyLengthBytes}, Cors:AllowedOriginsCount={CorsOriginsCount}, Swagger:Enabled={SwaggerEnabled}, Https:Redirect={HttpsRedirect}",
        app.Environment.EnvironmentName,
        connectionConfigured,
        jwtIssuerConfigured,
        jwtAudienceConfigured,
        jwtSigningKeyConfigured,
        jwtSigningKeyLengthBytes,
        corsOriginsCount,
        swaggerEnabled,
        httpsRedirect);
}

static async Task ApplyMigrationsAndSeedAsync(WebApplication app)
{
    using var scope = app.Services.CreateScope();
    var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var seeder = scope.ServiceProvider.GetRequiredService<DevelopmentAccountSeeder>();
    var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("Startup");

    await db.Database.MigrateAsync();
    logger.LogInformation("Database migrations applied.");

    await seeder.SeedAsync(config, app.Environment.IsDevelopment());
}

static async Task SeedOnlyAsync(WebApplication app)
{
    using var scope = app.Services.CreateScope();
    var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
    var seeder = scope.ServiceProvider.GetRequiredService<DevelopmentAccountSeeder>();
    var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("Startup");

    await seeder.SeedAsync(config, app.Environment.IsDevelopment());
    logger.LogInformation("Seed-only run completed (no migrations applied).");
}

static async Task CreateCoachAsync(WebApplication app)
{
    using var scope = app.Services.CreateScope();
    var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var passwordHasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();
    var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("Startup");

    await CoachBootstrapper.CreateOrResetCoachAsync(config, db, passwordHasher, logger);
}

public partial class Program { }
