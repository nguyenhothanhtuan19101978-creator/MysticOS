export interface PlanningGoalContract {
    id: string;

    description: string;

    sourceIntent: string;

    priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

    createdAt: number;
}