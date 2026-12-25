using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Infrastructure.Data.Configurations;

public class ClientWorkoutPlanConfiguration : IEntityTypeConfiguration<ClientWorkoutPlan>
{
    public void Configure(EntityTypeBuilder<ClientWorkoutPlan> builder)
    {
        builder.ToTable("ClientWorkoutPlans");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.ClientUserId).IsRequired();
        builder.Property(x => x.SourceTemplateId);
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(1000);
        builder.Property(x => x.CoachNotes).HasMaxLength(2000);
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(x => x.StartDate).IsRequired();
        builder.Property(x => x.EndDate);
        builder.Property(x => x.CreatedAtUtc).IsRequired();
        builder.Property(x => x.UpdatedAtUtc).IsRequired();

        builder.ToTable(table =>
        {
            table.HasCheckConstraint("CK_ClientWorkoutPlans_Status", $"Status IN ({EnumSqlNames<WorkoutPlanStatus>()})");
            table.HasCheckConstraint("CK_ClientWorkoutPlans_EndDate", "EndDate IS NULL OR EndDate >= StartDate");
        });

        builder.HasIndex(x => new { x.ClientUserId, x.Status });
        builder.HasIndex(x => x.ClientUserId)
            .IsUnique()
            .HasFilter("[Status] = 'Active'")
            .HasDatabaseName("IX_ClientWorkoutPlans_ClientUserId_Active");

        builder.HasOne(x => x.ClientUser)
            .WithMany()
            .HasForeignKey(x => x.ClientUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.SourceTemplate)
            .WithMany()
            .HasForeignKey(x => x.SourceTemplateId)
            .OnDelete(DeleteBehavior.Restrict);
    }

    private static string EnumSqlNames<TEnum>() where TEnum : struct, Enum =>
        string.Join(", ", Enum.GetNames<TEnum>().Select(name => $"'{name}'"));
}
