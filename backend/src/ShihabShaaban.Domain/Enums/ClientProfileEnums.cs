namespace ShihabShaaban.Domain.Enums;

/// <summary>Primary coaching goal selected by a client. Stored in SQL as its string name.</summary>
public enum ClientGoal
{
    FatLoss,
    MuscleGain,
    Maintenance,
    Strength,
    GeneralFitness,
    Other,
}

public enum ExperienceLevel
{
    Beginner,
    Intermediate,
    Advanced,
}

public enum TrainingLocation
{
    Gym,
    Home,
    Both,
}
