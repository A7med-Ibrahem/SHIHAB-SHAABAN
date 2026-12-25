using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ShihabShaaban.Domain.Entities;

namespace ShihabShaaban.Infrastructure.Data.Configurations;

public class WorkoutSetLogConfiguration : IEntityTypeConfiguration<WorkoutSetLog>
{
    public void Configure(EntityTypeBuilder<WorkoutSetLog> builder)
    {
        builder.ToTable("WorkoutSetLogs");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.SessionId).IsRequired();
        builder.Property(x => x.DayExerciseId).IsRequired();
        builder.Property(x => x.SetNumber).IsRequired();
        builder.Property(x => x.Reps);
        builder.Property(x => x.WeightKg).HasColumnType("decimal(6,2)");
        builder.Property(x => x.DurationSeconds);
        builder.Property(x => x.Rpe);
        builder.Property(x => x.CreatedAtUtc).IsRequired();
        builder.Property(x => x.UpdatedAtUtc).IsRequired();

        builder.ToTable(table =>
        {
            table.HasCheckConstraint("CK_WorkoutSetLogs_SetNumber", "SetNumber >= 1 AND SetNumber <= 30");
            table.HasCheckConstraint("CK_WorkoutSetLogs_Reps", "Reps IS NULL OR (Reps >= 0 AND Reps <= 500)");
            table.HasCheckConstraint("CK_WorkoutSetLogs_WeightKg", "WeightKg IS NULL OR (WeightKg >= 0 AND WeightKg <= 1000)");
            table.HasCheckConstraint("CK_WorkoutSetLogs_DurationSeconds", "DurationSeconds IS NULL OR (DurationSeconds >= 5 AND DurationSeconds <= 3600)");
            table.HasCheckConstraint("CK_WorkoutSetLogs_Rpe", "Rpe IS NULL OR (Rpe >= 1 AND Rpe <= 10)");
        });

        builder.HasIndex(x => new { x.SessionId, x.DayExerciseId, x.SetNumber }).IsUnique();
        builder.HasIndex(x => x.SessionId);

        builder.HasOne(x => x.Session)
            .WithMany(x => x.SetLogs)
            .HasForeignKey(x => x.SessionId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.DayExercise)
            .WithMany(x => x.SetLogs)
            .HasForeignKey(x => x.DayExerciseId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
