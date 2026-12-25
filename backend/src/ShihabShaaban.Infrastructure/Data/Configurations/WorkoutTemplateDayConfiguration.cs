using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ShihabShaaban.Domain.Entities;

namespace ShihabShaaban.Infrastructure.Data.Configurations;

public class WorkoutTemplateDayConfiguration : IEntityTypeConfiguration<WorkoutTemplateDay>
{
    public void Configure(EntityTypeBuilder<WorkoutTemplateDay> builder)
    {
        builder.ToTable("WorkoutTemplateDays");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.TemplateId).IsRequired();
        builder.Property(x => x.Order).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Notes).HasMaxLength(1000);

        builder.HasIndex(x => new { x.TemplateId, x.Order });

        builder.HasOne(x => x.Template)
            .WithMany(x => x.Days)
            .HasForeignKey(x => x.TemplateId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
