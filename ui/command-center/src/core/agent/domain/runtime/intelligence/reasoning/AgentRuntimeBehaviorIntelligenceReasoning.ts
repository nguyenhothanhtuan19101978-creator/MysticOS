export interface AgentRuntimeBehaviorIntelligenceReasoning {

    readonly agentId: string;

    readonly reasoningType: string;

    readonly explanation: string;

    readonly confidence: number;

    readonly generatedAt: string;
}