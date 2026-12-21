using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Infrastructure.Data.Configurations;

public class ClientProfileConfiguration : IEntityTypeConfiguration<ClientProfile>
{
    public void Configure(EntityTypeBuilder<ClientProfile> builder)
    {
        builder.ToTable("ClientProfiles");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.UserId).IsRequired();
        builder.Property(x => x.PhoneNumber).HasMaxLength(30);
        builder.Property(x => x.DateOfBirth);
        builder.Property(x => x.Gender).HasMaxLength(30);
        builder.Property(x => x.CoachNotes).HasMaxLength(4000);
        builder.Property(x => x.CreatedAtUtc).IsRequired();
        builder.Property(x => x.UpdatedAtUtc).IsRequired();

        builder.Property(x => x.HeightCm).HasColumnType("decimal(5,2)");
        builder.Property(x => x.PrimaryGoal).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.GoalDetails).HasMaxLength(1000);
        builder.Property(x => x.ExperienceLevel).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.TrainingLocation).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.TrainingDaysPerWeek);
        builder.Property(x => x.HealthNotes).HasMaxLength(2000);
        builder.Property(x => x.WhatsAppNumber).HasMaxLength(30);
        builder.Property(x => x.EmergencyContactName).HasMaxLength(200);
        builder.Property(x => x.EmergencyContactPhone).HasMaxLength(30);

        builder.ToTable(table =>
        {
            table.HasCheckConstraint("CK_ClientProfiles_HeightCm", "HeightCm IS NULL OR (HeightCm >= 100 AND HeightCm <= 250)");
            table.HasCheckConstraint("CK_ClientProfiles_TrainingDaysPerWeek", "TrainingDaysPerWeek IS NULL OR (TrainingDaysPerWeek >= 1 AND TrainingDaysPerWeek <= 7)");
            table.HasCheckConstraint("CK_ClientProfiles_PrimaryGoal", $"PrimaryGoal IS NULL OR PrimaryGoal IN ({EnumSqlNames<ClientGoal>()})");
            table.HasCheckConstraint("CK_ClientProfiles_ExperienceLevel", $"ExperienceLevel IS NULL OR ExperienceLevel IN ({EnumSqlNames<ExperienceLevel>()})");
            table.HasCheckConstraint("CK_ClientProfiles_TrainingLocation", $"TrainingLocation IS NULL OR TrainingLocation IN ({EnumSqlNames<TrainingLocation>()})");
        });

        builder.HasIndex(x => x.UserId).IsUnique();
    }

    private static string EnumSqlNames<TEnum>() where TEnum : struct, Enum =>
        string.Join(", ", Enum.GetNames<TEnum>().Select(name => $"'{name}'"));
}
