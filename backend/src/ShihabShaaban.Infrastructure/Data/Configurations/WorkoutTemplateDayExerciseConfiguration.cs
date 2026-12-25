using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ShihabShaaban.Domain.Entities;

namespace ShihabShaaban.Infrastructure.Data.Configurations;

public class WorkoutTemplateDayExerciseConfiguration : IEntityTypeConfiguration<WorkoutTemplateDayExercise>
{
    public void Configure(EntityTypeBuilder<WorkoutTemplateDayExercise> builder)
    {
        builder.ToTable("WorkoutTemplateDayExercises");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.DayId).IsRequired();
        builder.Property(x => x.Order).IsRequired();
        builder.Property(x => x.ExerciseId);
        builder.Property(x => x.ExerciseName).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Sets).IsRequired();
        builder.Property(x => x.RepsMin);
        builder.Property(x => x.RepsMax);
        builder.Property(x => x.DurationSeconds);
        builder.Property(x => x.RestSeconds);
        builder.Property(x => x.TargetRpe);
        builder.Property(x => x.Tempo).HasMaxLength(20);
        builder.Property(x => x.SupersetGroup).HasMaxLength(5);
        builder.Property(x => x.Notes).HasMaxLength(1000);

        builder.ToTable(table =>
        {
            table.HasCheckConstraint("CK_WorkoutTemplateDayExercises_Sets", "Sets >= 1 AND Sets <= 20");
            table.HasCheckConstraint("CK_WorkoutTemplateDayExercises_RepsMin", "RepsMin IS NULL OR (RepsMin >= 1 AND RepsMin <= 200)");
            table.HasCheckConstraint("CK_WorkoutTemplateDayExercises_RepsMax", "RepsMax IS NULL OR (RepsMax >= 1 AND RepsMax <= 200)");
            table.HasCheckConstraint("CK_WorkoutTemplateDayExercises_RepsRange", "(RepsMin IS NULL AND RepsMax IS NULL) OR (RepsMin IS NOT NULL AND (RepsMax IS NULL OR RepsMax >= RepsMin))");
            table.HasCheckConstraint("CK_WorkoutTemplateDayExercises_DurationSeconds", "DurationSeconds IS NULL OR (DurationSeconds >= 5 AND DurationSeconds <= 3600)");
            table.HasCheckConstraint("CK_WorkoutTemplateDayExercises_RestSeconds", "RestSeconds IS NULL OR (RestSeconds >= 0 AND RestSeconds <= 900)");
            table.HasCheckConstraint("CK_WorkoutTemplateDayExercises_TargetRpe", "TargetRpe IS NULL OR (TargetRpe >= 1 AND TargetRpe <= 10)");
            table.HasCheckConstraint("CK_WorkoutTemplateDayExercises_RepsOrDuration", "RepsMin IS NOT NULL OR DurationSeconds IS NOT NULL");
        });

        builder.HasIndex(x => new { x.DayId, x.Order });

        builder.HasOne(x => x.Day)
            .WithMany(x => x.Exercises)
            .HasForeignKey(x => x.DayId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.Exercise)
            .WithMany()
            .HasForeignKey(x => x.ExerciseId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
