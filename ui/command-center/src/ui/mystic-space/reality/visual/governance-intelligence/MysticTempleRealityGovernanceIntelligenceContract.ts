export type MysticGovernanceRiskLevel =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";


export interface MysticTempleGovernanceContext {


    realityId:
    string;


    proposedAction:
    string;


    confidence:
    number;


    historicalSuccessRate:
    number;


    knowledgeConfidence:
    number;

}



export interface MysticTempleGovernanceIntelligenceDecision {


    realityId:
    string;


    approved:
    boolean;


    risk:
    MysticGovernanceRiskLevel;


    reasoning:
    string;


    requiresFounderReview:
    boolean;


    timestamp:
    number;

}