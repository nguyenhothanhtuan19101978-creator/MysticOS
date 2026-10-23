export interface AgentRuntimeBehaviorIntelligenceDashboardSurface {
    readonly agentId: string;
    readonly intelligenceStatus: string;
    readonly behaviorPattern: string;
    readonly confidence: number;
    readonly lastUpdated: string;
}