using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ShihabShaaban.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class Phase1ClientProfileAndPasswordPolicy : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "MustChangePassword",
                table: "Users",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "EmergencyContactName",
                table: "ClientProfiles",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "EmergencyContactPhone",
                table: "ClientProfiles",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ExperienceLevel",
                table: "ClientProfiles",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "GoalDetails",
                table: "ClientProfiles",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "HealthNotes",
                table: "ClientProfiles",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "HeightCm",
                table: "ClientProfiles",
                type: "decimal(5,2)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PrimaryGoal",
                table: "ClientProfiles",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "TrainingDaysPerWeek",
                table: "ClientProfiles",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TrainingLocation",
                table: "ClientProfiles",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "WhatsAppNumber",
                table: "ClientProfiles",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true);

            migrationBuilder.AddCheckConstraint(
                name: "CK_ClientProfiles_ExperienceLevel",
                table: "ClientProfiles",
                sql: "ExperienceLevel IS NULL OR ExperienceLevel IN ('Beginner', 'Intermediate', 'Advanced')");

            migrationBuilder.AddCheckConstraint(
                name: "CK_ClientProfiles_HeightCm",
                table: "ClientProfiles",
                sql: "HeightCm IS NULL OR (HeightCm >= 100 AND HeightCm <= 250)");

            migrationBuilder.AddCheckConstraint(
                name: "CK_ClientProfiles_PrimaryGoal",
                table: "ClientProfiles",
                sql: "PrimaryGoal IS NULL OR PrimaryGoal IN ('FatLoss', 'MuscleGain', 'Maintenance', 'Strength', 'GeneralFitness', 'Other')");

            migrationBuilder.AddCheckConstraint(
                name: "CK_ClientProfiles_TrainingDaysPerWeek",
                table: "ClientProfiles",
                sql: "TrainingDaysPerWeek IS NULL OR (TrainingDaysPerWeek >= 1 AND TrainingDaysPerWeek <= 7)");

            migrationBuilder.AddCheckConstraint(
                name: "CK_ClientProfiles_TrainingLocation",
                table: "ClientProfiles",
                sql: "TrainingLocation IS NULL OR TrainingLocation IN ('Gym', 'Home', 'Both')");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_ClientProfiles_ExperienceLevel",
                table: "ClientProfiles");

            migrationBuilder.DropCheckConstraint(
                name: "CK_ClientProfiles_HeightCm",
                table: "ClientProfiles");

            migrationBuilder.DropCheckConstraint(
                name: "CK_ClientProfiles_PrimaryGoal",
                table: "ClientProfiles");

            migrationBuilder.DropCheckConstraint(
                name: "CK_ClientProfiles_TrainingDaysPerWeek",
                table: "ClientProfiles");

            migrationBuilder.DropCheckConstraint(
                name: "CK_ClientProfiles_TrainingLocation",
                table: "ClientProfiles");

            migrationBuilder.DropColumn(
                name: "MustChangePassword",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "EmergencyContactName",
                table: "ClientProfiles");

            migrationBuilder.DropColumn(
                name: "EmergencyContactPhone",
                table: "ClientProfiles");

            migrationBuilder.DropColumn(
                name: "ExperienceLevel",
                table: "ClientProfiles");

            migrationBuilder.DropColumn(
                name: "GoalDetails",
                table: "ClientProfiles");

            migrationBuilder.DropColumn(
                name: "HealthNotes",
                table: "ClientProfiles");

            migrationBuilder.DropColumn(
                name: "HeightCm",
                table: "ClientProfiles");

            migrationBuilder.DropColumn(
                name: "PrimaryGoal",
                table: "ClientProfiles");

            migrationBuilder.DropColumn(
                name: "TrainingDaysPerWeek",
                table: "ClientProfiles");

            migrationBuilder.DropColumn(
                name: "TrainingLocation",
                table: "ClientProfiles");

            migrationBuilder.DropColumn(
                name: "WhatsAppNumber",
                table: "ClientProfiles");
        }
    }
}
