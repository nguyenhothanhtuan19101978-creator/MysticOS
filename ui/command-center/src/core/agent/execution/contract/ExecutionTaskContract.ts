export interface ExecutionTaskContract {

    id: string;

    planId: string;

    objective: string;

    steps: string[];

    priority:
        "LOW" |
        "MEDIUM" |
        "HIGH" |
        "CRITICAL";

    createdAt: number;
}