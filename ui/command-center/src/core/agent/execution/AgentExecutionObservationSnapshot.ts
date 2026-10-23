import type { AgentExecutionObservation } from "./AgentExecutionObservation";

export interface AgentExecutionObservationSnapshot {
    readonly observation: AgentExecutionObservation;
    readonly capturedAt: string;
}