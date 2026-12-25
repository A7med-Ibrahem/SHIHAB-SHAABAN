using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ShihabShaaban.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class Phase3WorkoutLibraryAndPlans : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Exercises",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    MuscleGroup = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Equipment = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Instructions = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: true),
                    VideoUrl = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Exercises", x => x.Id);
                    table.CheckConstraint("CK_Exercises_MuscleGroup", "MuscleGroup IN ('Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Forearms', 'Quadriceps', 'Hamstrings', 'Glutes', 'Calves', 'Core', 'FullBody', 'Cardio', 'Other')");
                });

            migrationBuilder.CreateTable(
                name: "WorkoutTemplates",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WorkoutTemplates", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ClientWorkoutPlans",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ClientUserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    SourceTemplateId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    CoachNotes = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    StartDate = table.Column<DateOnly>(type: "date", nullable: false),
                    EndDate = table.Column<DateOnly>(type: "date", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ClientWorkoutPlans", x => x.Id);
                    table.CheckConstraint("CK_ClientWorkoutPlans_EndDate", "EndDate IS NULL OR EndDate >= StartDate");
                    table.CheckConstraint("CK_ClientWorkoutPlans_Status", "Status IN ('Active', 'Completed', 'Archived')");
                    table.ForeignKey(
                        name: "FK_ClientWorkoutPlans_Users_ClientUserId",
                        column: x => x.ClientUserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_ClientWorkoutPlans_WorkoutTemplates_SourceTemplateId",
                        column: x => x.SourceTemplateId,
                        principalTable: "WorkoutTemplates",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "WorkoutTemplateDays",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TemplateId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Order = table.Column<int>(type: "int", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WorkoutTemplateDays", x => x.Id);
                    table.ForeignKey(
                        name: "FK_WorkoutTemplateDays_WorkoutTemplates_TemplateId",
                        column: x => x.TemplateId,
                        principalTable: "WorkoutTemplates",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ClientWorkoutDays",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PlanId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Order = table.Column<int>(type: "int", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Weekday = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    Notes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    IsRemoved = table.Column<bool>(type: "bit", nullable: false),
                    RemovedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ClientWorkoutDays", x => x.Id);
                    table.CheckConstraint("CK_ClientWorkoutDays_Weekday", "Weekday IS NULL OR Weekday IN ('Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday')");
                    table.ForeignKey(
                        name: "FK_ClientWorkoutDays_ClientWorkoutPlans_PlanId",
                        column: x => x.PlanId,
                        principalTable: "ClientWorkoutPlans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "WorkoutTemplateDayExercises",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DayId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Order = table.Column<int>(type: "int", nullable: false),
                    ExerciseId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    ExerciseName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Sets = table.Column<int>(type: "int", nullable: false),
                    RepsMin = table.Column<int>(type: "int", nullable: true),
                    RepsMax = table.Column<int>(type: "int", nullable: true),
                    DurationSeconds = table.Column<int>(type: "int", nullable: true),
                    RestSeconds = table.Column<int>(type: "int", nullable: true),
                    TargetRpe = table.Column<int>(type: "int", nullable: true),
                    Tempo = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    SupersetGroup = table.Column<string>(type: "nvarchar(5)", maxLength: 5, nullable: true),
                    Notes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WorkoutTemplateDayExercises", x => x.Id);
                    table.CheckConstraint("CK_WorkoutTemplateDayExercises_DurationSeconds", "DurationSeconds IS NULL OR (DurationSeconds >= 5 AND DurationSeconds <= 3600)");
                    table.CheckConstraint("CK_WorkoutTemplateDayExercises_RepsMax", "RepsMax IS NULL OR (RepsMax >= 1 AND RepsMax <= 200)");
                    table.CheckConstraint("CK_WorkoutTemplateDayExercises_RepsMin", "RepsMin IS NULL OR (RepsMin >= 1 AND RepsMin <= 200)");
                    table.CheckConstraint("CK_WorkoutTemplateDayExercises_RepsOrDuration", "RepsMin IS NOT NULL OR DurationSeconds IS NOT NULL");
                    table.CheckConstraint("CK_WorkoutTemplateDayExercises_RepsRange", "(RepsMin IS NULL AND RepsMax IS NULL) OR (RepsMin IS NOT NULL AND (RepsMax IS NULL OR RepsMax >= RepsMin))");
                    table.CheckConstraint("CK_WorkoutTemplateDayExercises_RestSeconds", "RestSeconds IS NULL OR (RestSeconds >= 0 AND RestSeconds <= 900)");
                    table.CheckConstraint("CK_WorkoutTemplateDayExercises_Sets", "Sets >= 1 AND Sets <= 20");
                    table.CheckConstraint("CK_WorkoutTemplateDayExercises_TargetRpe", "TargetRpe IS NULL OR (TargetRpe >= 1 AND TargetRpe <= 10)");
                    table.ForeignKey(
                        name: "FK_WorkoutTemplateDayExercises_Exercises_ExerciseId",
                        column: x => x.ExerciseId,
                        principalTable: "Exercises",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_WorkoutTemplateDayExercises_WorkoutTemplateDays_DayId",
                        column: x => x.DayId,
                        principalTable: "WorkoutTemplateDays",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ClientWorkoutDayExercises",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DayId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Order = table.Column<int>(type: "int", nullable: false),
                    ExerciseId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    ExerciseName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Sets = table.Column<int>(type: "int", nullable: false),
                    RepsMin = table.Column<int>(type: "int", nullable: true),
                    RepsMax = table.Column<int>(type: "int", nullable: true),
                    DurationSeconds = table.Column<int>(type: "int", nullable: true),
                    RestSeconds = table.Column<int>(type: "int", nullable: true),
                    TargetRpe = table.Column<int>(type: "int", nullable: true),
                    Tempo = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    SupersetGroup = table.Column<string>(type: "nvarchar(5)", maxLength: 5, nullable: true),
                    Notes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    IsRemoved = table.Column<bool>(type: "bit", nullable: false),
                    RemovedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ClientWorkoutDayExercises", x => x.Id);
                    table.CheckConstraint("CK_ClientWorkoutDayExercises_DurationSeconds", "DurationSeconds IS NULL OR (DurationSeconds >= 5 AND DurationSeconds <= 3600)");
                    table.CheckConstraint("CK_ClientWorkoutDayExercises_RepsMax", "RepsMax IS NULL OR (RepsMax >= 1 AND RepsMax <= 200)");
                    table.CheckConstraint("CK_ClientWorkoutDayExercises_RepsMin", "RepsMin IS NULL OR (RepsMin >= 1 AND RepsMin <= 200)");
                    table.CheckConstraint("CK_ClientWorkoutDayExercises_RepsOrDuration", "RepsMin IS NOT NULL OR DurationSeconds IS NOT NULL");
                    table.CheckConstraint("CK_ClientWorkoutDayExercises_RepsRange", "(RepsMin IS NULL AND RepsMax IS NULL) OR (RepsMin IS NOT NULL AND (RepsMax IS NULL OR RepsMax >= RepsMin))");
                    table.CheckConstraint("CK_ClientWorkoutDayExercises_RestSeconds", "RestSeconds IS NULL OR (RestSeconds >= 0 AND RestSeconds <= 900)");
                    table.CheckConstraint("CK_ClientWorkoutDayExercises_Sets", "Sets >= 1 AND Sets <= 20");
                    table.CheckConstraint("CK_ClientWorkoutDayExercises_TargetRpe", "TargetRpe IS NULL OR (TargetRpe >= 1 AND TargetRpe <= 10)");
                    table.ForeignKey(
                        name: "FK_ClientWorkoutDayExercises_ClientWorkoutDays_DayId",
                        column: x => x.DayId,
                        principalTable: "ClientWorkoutDays",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_ClientWorkoutDayExercises_Exercises_ExerciseId",
                        column: x => x.ExerciseId,
                        principalTable: "Exercises",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "WorkoutSessions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ClientUserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PlanId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DayId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    SessionDate = table.Column<DateOnly>(type: "date", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    ClientNotes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    StartedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CompletedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WorkoutSessions", x => x.Id);
                    table.CheckConstraint("CK_WorkoutSessions_Status", "Status IN ('InProgress', 'Completed')");
                    table.ForeignKey(
                        name: "FK_WorkoutSessions_ClientWorkoutDays_DayId",
                        column: x => x.DayId,
                        principalTable: "ClientWorkoutDays",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_WorkoutSessions_ClientWorkoutPlans_PlanId",
                        column: x => x.PlanId,
                        principalTable: "ClientWorkoutPlans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_WorkoutSessions_Users_ClientUserId",
                        column: x => x.ClientUserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "WorkoutSetLogs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    SessionId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DayExerciseId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    SetNumber = table.Column<int>(type: "int", nullable: false),
                    Reps = table.Column<int>(type: "int", nullable: true),
                    WeightKg = table.Column<decimal>(type: "decimal(6,2)", nullable: true),
                    DurationSeconds = table.Column<int>(type: "int", nullable: true),
                    Rpe = table.Column<int>(type: "int", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WorkoutSetLogs", x => x.Id);
                    table.CheckConstraint("CK_WorkoutSetLogs_DurationSeconds", "DurationSeconds IS NULL OR (DurationSeconds >= 5 AND DurationSeconds <= 3600)");
                    table.CheckConstraint("CK_WorkoutSetLogs_Reps", "Reps IS NULL OR (Reps >= 0 AND Reps <= 500)");
                    table.CheckConstraint("CK_WorkoutSetLogs_Rpe", "Rpe IS NULL OR (Rpe >= 1 AND Rpe <= 10)");
                    table.CheckConstraint("CK_WorkoutSetLogs_SetNumber", "SetNumber >= 1 AND SetNumber <= 30");
                    table.CheckConstraint("CK_WorkoutSetLogs_WeightKg", "WeightKg IS NULL OR (WeightKg >= 0 AND WeightKg <= 1000)");
                    table.ForeignKey(
                        name: "FK_WorkoutSetLogs_ClientWorkoutDayExercises_DayExerciseId",
                        column: x => x.DayExerciseId,
                        principalTable: "ClientWorkoutDayExercises",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_WorkoutSetLogs_WorkoutSessions_SessionId",
                        column: x => x.SessionId,
                        principalTable: "WorkoutSessions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ClientWorkoutDayExercises_DayId_Order",
                table: "ClientWorkoutDayExercises",
                columns: new[] { "DayId", "Order" });

            migrationBuilder.CreateIndex(
                name: "IX_ClientWorkoutDayExercises_ExerciseId",
                table: "ClientWorkoutDayExercises",
                column: "ExerciseId");

            migrationBuilder.CreateIndex(
                name: "IX_ClientWorkoutDays_PlanId_Order",
                table: "ClientWorkoutDays",
                columns: new[] { "PlanId", "Order" });

            migrationBuilder.CreateIndex(
                name: "IX_ClientWorkoutPlans_ClientUserId_Active",
                table: "ClientWorkoutPlans",
                column: "ClientUserId",
                unique: true,
                filter: "[Status] = 'Active'");

            migrationBuilder.CreateIndex(
                name: "IX_ClientWorkoutPlans_ClientUserId_Status",
                table: "ClientWorkoutPlans",
                columns: new[] { "ClientUserId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_ClientWorkoutPlans_SourceTemplateId",
                table: "ClientWorkoutPlans",
                column: "SourceTemplateId");

            migrationBuilder.CreateIndex(
                name: "IX_Exercises_IsActive",
                table: "Exercises",
                column: "IsActive");

            migrationBuilder.CreateIndex(
                name: "IX_Exercises_MuscleGroup",
                table: "Exercises",
                column: "MuscleGroup");

            migrationBuilder.CreateIndex(
                name: "IX_Exercises_Name_Active",
                table: "Exercises",
                column: "Name",
                unique: true,
                filter: "[IsActive] = 1");

            migrationBuilder.CreateIndex(
                name: "IX_WorkoutSessions_ClientUserId_DayId_SessionDate",
                table: "WorkoutSessions",
                columns: new[] { "ClientUserId", "DayId", "SessionDate" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_WorkoutSessions_ClientUserId_SessionDate",
                table: "WorkoutSessions",
                columns: new[] { "ClientUserId", "SessionDate" });

            migrationBuilder.CreateIndex(
                name: "IX_WorkoutSessions_DayId",
                table: "WorkoutSessions",
                column: "DayId");

            migrationBuilder.CreateIndex(
                name: "IX_WorkoutSessions_PlanId",
                table: "WorkoutSessions",
                column: "PlanId");

            migrationBuilder.CreateIndex(
                name: "IX_WorkoutSetLogs_DayExerciseId",
                table: "WorkoutSetLogs",
                column: "DayExerciseId");

            migrationBuilder.CreateIndex(
                name: "IX_WorkoutSetLogs_SessionId",
                table: "WorkoutSetLogs",
                column: "SessionId");

            migrationBuilder.CreateIndex(
                name: "IX_WorkoutSetLogs_SessionId_DayExerciseId_SetNumber",
                table: "WorkoutSetLogs",
                columns: new[] { "SessionId", "DayExerciseId", "SetNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_WorkoutTemplateDayExercises_DayId_Order",
                table: "WorkoutTemplateDayExercises",
                columns: new[] { "DayId", "Order" });

            migrationBuilder.CreateIndex(
                name: "IX_WorkoutTemplateDayExercises_ExerciseId",
                table: "WorkoutTemplateDayExercises",
                column: "ExerciseId");

            migrationBuilder.CreateIndex(
                name: "IX_WorkoutTemplateDays_TemplateId_Order",
                table: "WorkoutTemplateDays",
                columns: new[] { "TemplateId", "Order" });

            migrationBuilder.CreateIndex(
                name: "IX_WorkoutTemplates_IsActive",
                table: "WorkoutTemplates",
                column: "IsActive");

            migrationBuilder.CreateIndex(
                name: "IX_WorkoutTemplates_Name",
                table: "WorkoutTemplates",
                column: "Name");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "WorkoutSetLogs");

            migrationBuilder.DropTable(
                name: "WorkoutTemplateDayExercises");

            migrationBuilder.DropTable(
                name: "ClientWorkoutDayExercises");

            migrationBuilder.DropTable(
                name: "WorkoutSessions");

            migrationBuilder.DropTable(
                name: "WorkoutTemplateDays");

            migrationBuilder.DropTable(
                name: "Exercises");

            migrationBuilder.DropTable(
                name: "ClientWorkoutDays");

            migrationBuilder.DropTable(
                name: "ClientWorkoutPlans");

            migrationBuilder.DropTable(
                name: "WorkoutTemplates");
        }
    }
}
