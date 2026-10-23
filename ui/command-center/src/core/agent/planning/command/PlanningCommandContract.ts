export interface PlanningCommandContract {

    commandId: string;

    command:
        "CREATE_PLAN" |
        "EVALUATE_PLAN";

    payload: unknown;

    timestamp: number;
}


export interface PlanningCommandResult {

    success: boolean;

    commandId: string;

    result?: unknown;

    error?: string;

    timestamp: number;
}