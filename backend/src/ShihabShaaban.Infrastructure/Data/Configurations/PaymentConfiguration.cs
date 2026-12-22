using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ShihabShaaban.Domain.Entities;
using ShihabShaaban.Domain.Enums;

namespace ShihabShaaban.Infrastructure.Data.Configurations;

public class PaymentConfiguration : IEntityTypeConfiguration<Payment>
{
    public void Configure(EntityTypeBuilder<Payment> builder)
    {
        builder.ToTable("Payments");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.SubscriptionId).IsRequired();
        builder.Property(x => x.ClientUserId).IsRequired();
        builder.Property(x => x.AmountEgp).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(x => x.PaidOn).IsRequired();
        builder.Property(x => x.Method).HasConversion<string>().HasMaxLength(30).IsRequired();
        builder.Property(x => x.Reference).HasMaxLength(100);
        builder.Property(x => x.Notes).HasMaxLength(1000);
        builder.Property(x => x.IsVoided).IsRequired();
        builder.Property(x => x.VoidReason).HasMaxLength(500);
        builder.Property(x => x.VoidedAtUtc);
        builder.Property(x => x.CreatedAtUtc).IsRequired();

        builder.ToTable(table =>
        {
            table.HasCheckConstraint("CK_Payments_Method", $"Method IN ({EnumSqlNames<PaymentMethod>()})");
            table.HasCheckConstraint("CK_Payments_AmountEgp", "AmountEgp > 0");
        });

        builder.HasIndex(x => x.SubscriptionId);
        builder.HasIndex(x => x.PaidOn);
        builder.HasIndex(x => x.ClientUserId);

        builder.HasOne(x => x.Subscription)
            .WithMany(x => x.Payments)
            .HasForeignKey(x => x.SubscriptionId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.ClientUser)
            .WithMany()
            .HasForeignKey(x => x.ClientUserId)
            .OnDelete(DeleteBehavior.Restrict);
    }

    private static string EnumSqlNames<TEnum>() where TEnum : struct, Enum =>
        string.Join(", ", Enum.GetNames<TEnum>().Select(name => $"'{name}'"));
}
