import type { AgentExecutionObservation } from "./AgentExecutionObservation";

export interface AgentExecutionObservationPublisher {
    publish(
        observation: AgentExecutionObservation,
    ): void;
}