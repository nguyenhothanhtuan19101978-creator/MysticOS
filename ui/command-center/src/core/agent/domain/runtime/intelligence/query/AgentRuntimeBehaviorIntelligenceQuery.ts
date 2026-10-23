export interface AgentRuntimeBehaviorIntelligenceQuery {
    readonly queryId: string;
    readonly agentId: string;
    readonly requestedAt: string;
    readonly type: "GET_BEHAVIOR_INTELLIGENCE";
}