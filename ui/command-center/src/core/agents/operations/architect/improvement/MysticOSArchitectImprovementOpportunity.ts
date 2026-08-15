export type MysticOSArchitectImprovementOpportunityType =
    | "REGRESSION"
    | "REPEATED_DISSENT"
    | "LOW_CONFIDENCE"
    | "PERFORMANCE_GAP"
    | "REPEATED_SUCCESS";

export interface MysticOSArchitectImprovementOpportunity {

    opportunityId:string;

    pairId:string;

    capabilityId:string;

    type:MysticOSArchitectImprovementOpportunityType;

    description:string;

    evidenceIds:string[];

    confidence:number;

    priority:number;

    createdAt:number;

    sealed:boolean;

}
