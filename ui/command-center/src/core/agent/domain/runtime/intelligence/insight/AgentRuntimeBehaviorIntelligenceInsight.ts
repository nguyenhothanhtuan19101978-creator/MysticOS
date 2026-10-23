export interface AgentRuntimeBehaviorIntelligenceInsight {

    readonly agentId: string;

    readonly insightType: string;

    readonly summary: string;

    readonly confidence: number;

    readonly createdAt: string;
}