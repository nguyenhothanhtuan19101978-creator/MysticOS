export interface AgentRuntimeBehaviorIntelligenceCommand {
    readonly commandId: string;
    readonly agentId: string;
    readonly requestedAt: string;
    readonly action: "OBSERVE_BEHAVIOR";
}