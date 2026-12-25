using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Infrastructure.Data.Configurations;

public class WorkoutSessionConfiguration : IEntityTypeConfiguration<WorkoutSession>
{
    public void Configure(EntityTypeBuilder<WorkoutSession> builder)
    {
        builder.ToTable("WorkoutSessions");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.ClientUserId).IsRequired();
        builder.Property(x => x.PlanId).IsRequired();
        builder.Property(x => x.DayId).IsRequired();
        builder.Property(x => x.SessionDate).IsRequired();
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(x => x.ClientNotes).HasMaxLength(1000);
        builder.Property(x => x.StartedAtUtc).IsRequired();
        builder.Property(x => x.CompletedAtUtc);

        builder.ToTable(table =>
        {
            table.HasCheckConstraint("CK_WorkoutSessions_Status", $"Status IN ({EnumSqlNames<WorkoutSessionStatus>()})");
        });

        builder.HasIndex(x => new { x.ClientUserId, x.DayId, x.SessionDate }).IsUnique();
        builder.HasIndex(x => new { x.ClientUserId, x.SessionDate });
        builder.HasIndex(x => x.PlanId);

        builder.HasOne(x => x.ClientUser)
            .WithMany()
            .HasForeignKey(x => x.ClientUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Plan)
            .WithMany(x => x.Sessions)
            .HasForeignKey(x => x.PlanId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Day)
            .WithMany(x => x.Sessions)
            .HasForeignKey(x => x.DayId)
            .OnDelete(DeleteBehavior.Restrict);
    }

    private static string EnumSqlNames<TEnum>() where TEnum : struct, Enum =>
        string.Join(", ", Enum.GetNames<TEnum>().Select(name => $"'{name}'"));
}
