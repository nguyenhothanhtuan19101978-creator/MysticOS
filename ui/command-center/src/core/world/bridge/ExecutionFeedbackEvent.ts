export type ExecutionFeedbackTargetWorld =
    | "CONSTITUTION_WORLD"
    | "LIVING_WORLD";


export type ExecutionFeedbackType =
    | "EXECUTION_COMPLETED"
    | "EXECUTION_FAILED";


export interface ExecutionFeedbackEvent {

    eventId: string;

    sourceWorld:
        "MACHINE_WORLD";

    targetWorld:
        ExecutionFeedbackTargetWorld;

    evidenceId: string;

    eventType:
        ExecutionFeedbackType;

    timestamp: number;
}