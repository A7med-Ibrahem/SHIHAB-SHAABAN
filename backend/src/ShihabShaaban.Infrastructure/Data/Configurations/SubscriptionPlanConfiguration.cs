using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ShihabShaaban.Domain.Entities;

namespace ShihabShaaban.Infrastructure.Data.Configurations;

public class SubscriptionPlanConfiguration : IEntityTypeConfiguration<SubscriptionPlan>
{
    public void Configure(EntityTypeBuilder<SubscriptionPlan> builder)
    {
        builder.ToTable("SubscriptionPlans");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(1000);
        builder.Property(x => x.DefaultDurationDays);
        builder.Property(x => x.IsActive).IsRequired();
        builder.Property(x => x.CreatedAtUtc).IsRequired();
        builder.Property(x => x.UpdatedAtUtc).IsRequired();

        builder.ToTable(table =>
        {
            table.HasCheckConstraint("CK_SubscriptionPlans_DefaultDurationDays", "DefaultDurationDays IS NULL OR (DefaultDurationDays >= 1 AND DefaultDurationDays <= 1100)");
        });

        builder.HasIndex(x => x.IsActive);
        builder.HasIndex(x => x.Name);
    }
}
