export type MysticRealityDecisionPriority =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";


export interface MysticTempleRealityDecisionInput {


    realityId:
    string;


    adaptationLevel:
    number;


    governanceApproved:
    boolean;


    reason:
    string;

}



export interface MysticTempleRealityDecisionPlan {


    realityId:
    string;


    priority:
    MysticRealityDecisionPriority;


    action:
    string;


    confidence:
    number;


    requiresFounderApproval:
    boolean;


    generatedAt:
    number;

}