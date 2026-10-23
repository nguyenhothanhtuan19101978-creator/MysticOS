export interface AgentDecisionProposal {
    readonly id: string;
    readonly title: string;
    readonly summary: string;

    readonly capabilityId: string;
    readonly skillId: string;

    readonly confidence: number;

    readonly reasoning: readonly string[];

    readonly createdAt: string;
}