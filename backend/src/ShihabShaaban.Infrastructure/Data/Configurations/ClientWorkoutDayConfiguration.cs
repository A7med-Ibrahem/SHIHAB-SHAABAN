using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Infrastructure.Data.Configurations;

public class ClientWorkoutDayConfiguration : IEntityTypeConfiguration<ClientWorkoutDay>
{
    public void Configure(EntityTypeBuilder<ClientWorkoutDay> builder)
    {
        builder.ToTable("ClientWorkoutDays");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.PlanId).IsRequired();
        builder.Property(x => x.Order).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Weekday).HasConversion<string?>().HasMaxLength(20);
        builder.Property(x => x.Notes).HasMaxLength(1000);
        builder.Property(x => x.IsRemoved).IsRequired();
        builder.Property(x => x.RemovedAtUtc);

        builder.ToTable(table =>
        {
            table.HasCheckConstraint("CK_ClientWorkoutDays_Weekday", $"Weekday IS NULL OR Weekday IN ({EnumSqlNames<Weekday>()})");
        });

        builder.HasIndex(x => new { x.PlanId, x.Order });

        builder.HasOne(x => x.Plan)
            .WithMany(x => x.Days)
            .HasForeignKey(x => x.PlanId)
            .OnDelete(DeleteBehavior.Restrict);
    }

    private static string EnumSqlNames<TEnum>() where TEnum : struct, Enum =>
        string.Join(", ", Enum.GetNames<TEnum>().Select(name => $"'{name}'"));
}
