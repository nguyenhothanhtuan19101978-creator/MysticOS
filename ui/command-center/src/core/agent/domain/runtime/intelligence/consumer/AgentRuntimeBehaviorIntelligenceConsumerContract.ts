export interface AgentRuntimeBehaviorIntelligenceObservation {
    readonly agentId: string;
    readonly runtimeState: string;
    readonly behaviorPattern: string;
    readonly confidence: number;
    readonly observedAt: string;
}

export interface AgentRuntimeBehaviorIntelligenceConsumerContract {
    observe(
        agentId: string
    ): AgentRuntimeBehaviorIntelligenceObservation;

    isAvailable(): boolean;
}