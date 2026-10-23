export interface AgentRuntimeBehaviorIntelligenceEvidence {
    readonly evidenceId: string;
    readonly agentId: string;
    readonly behaviorPattern: string;
    readonly confidence: number;
    readonly createdAt: string;
}