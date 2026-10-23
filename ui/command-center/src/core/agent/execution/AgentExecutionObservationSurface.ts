import type { AgentExecutionObservation } from "./AgentExecutionObservation";

export interface AgentExecutionObservationSurface {
    latest():
        AgentExecutionObservation | undefined;

    history():
        readonly AgentExecutionObservation[];
}