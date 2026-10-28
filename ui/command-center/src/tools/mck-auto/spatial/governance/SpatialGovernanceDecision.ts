export interface SpatialGovernanceDecision {

    module: string;

    approved: boolean;

    reason: string;

    confidence: number;

    timestamp: number;

}