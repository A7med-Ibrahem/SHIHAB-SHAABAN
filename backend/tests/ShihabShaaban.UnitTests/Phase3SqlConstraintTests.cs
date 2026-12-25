using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;
using ShihabShaaban.Infrastructure.Data;

namespace ShihabShaaban.UnitTests;

public class Phase3SqlConstraintTests
{
    private static string LocalDbConn(string dbName)
        => $"Server=(localdb)\\MSSQLLocalDB;Database={dbName};Trusted_Connection=True;TrustServerCertificate=True;";

    [Fact]
    public async Task OneActivePlanPerClient_IsEnforcedByFilteredUniqueIndex()
    {
        var dbName = "ShihabShaaban_Phase3_Test_" + Guid.NewGuid().ToString("N")[..8];
        var master = "Server=(localdb)\\MSSQLLocalDB;Database=master;Trusted_Connection=True;TrustServerCertificate=True;";
        try
        {
            await using (var conn = new SqlConnection(master))
            {
                await conn.OpenAsync();
                await using var cmd = conn.CreateCommand();
                cmd.CommandText = $"IF DB_ID('{dbName}') IS NULL CREATE DATABASE [{dbName}];";
                await cmd.ExecuteNonQueryAsync();
            }

            var options = new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(LocalDbConn(dbName)).Options;
            await using (var db = new AppDbContext(options))
            {
                await db.Database.MigrateAsync();
                var now = DateTime.UtcNow;
                var client = new User { Id = Guid.NewGuid(), FullName = "C1", Email = "c1@test.com", NormalizedEmail = "C1@TEST.COM", PasswordHash = "x", Role = UserRole.Client, IsActive = true, CreatedAtUtc = now, UpdatedAtUtc = now };
                db.Users.Add(client);
                await db.SaveChangesAsync();

                db.ClientWorkoutPlans.Add(new ClientWorkoutPlan { Id = Guid.NewGuid(), ClientUserId = client.Id, Name = "P1", Status = WorkoutPlanStatus.Active, StartDate = new DateOnly(2026,12,22), CreatedAtUtc = now, UpdatedAtUtc = now });
                await db.SaveChangesAsync();

                db.ClientWorkoutPlans.Add(new ClientWorkoutPlan { Id = Guid.NewGuid(), ClientUserId = client.Id, Name = "P2", Status = WorkoutPlanStatus.Active, StartDate = new DateOnly(2026,12,22), CreatedAtUtc = now, UpdatedAtUtc = now });
                await Assert.ThrowsAsync<DbUpdateException>(() => db.SaveChangesAsync());
            }
        }
        finally
        {
            try
            {
                await using var conn = new SqlConnection(master);
                await conn.OpenAsync();
                await using var cmd = conn.CreateCommand();
                cmd.CommandText = $"IF DB_ID('{dbName}') IS NOT NULL BEGIN ALTER DATABASE [{dbName}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [{dbName}]; END";
                await cmd.ExecuteNonQueryAsync();
            }
            catch { /* cleanup best effort */ }
        }
    }
}
