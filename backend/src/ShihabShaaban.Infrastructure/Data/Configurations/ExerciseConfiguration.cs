using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Infrastructure.Data.Configurations;

public class ExerciseConfiguration : IEntityTypeConfiguration<Exercise>
{
    public void Configure(EntityTypeBuilder<Exercise> builder)
    {
        builder.ToTable("Exercises");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.MuscleGroup).HasConversion<string>().HasMaxLength(30).IsRequired();
        builder.Property(x => x.Equipment).HasMaxLength(100);
        builder.Property(x => x.Instructions).HasMaxLength(4000);
        builder.Property(x => x.VideoUrl).HasMaxLength(500);
        builder.Property(x => x.IsActive).IsRequired();
        builder.Property(x => x.CreatedAtUtc).IsRequired();
        builder.Property(x => x.UpdatedAtUtc).IsRequired();

        builder.ToTable(table =>
        {
            table.HasCheckConstraint("CK_Exercises_MuscleGroup", $"MuscleGroup IN ({EnumSqlNames<MuscleGroup>()})");
        });

        builder.HasIndex(x => x.MuscleGroup);
        builder.HasIndex(x => x.IsActive);
        builder.HasIndex(x => x.Name).IsUnique().HasFilter("[IsActive] = 1").HasDatabaseName("IX_Exercises_Name_Active");
    }

    private static string EnumSqlNames<TEnum>() where TEnum : struct, Enum =>
        string.Join(", ", Enum.GetNames<TEnum>().Select(name => $"'{name}'"));
}
