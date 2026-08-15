export type MysticOSImprovementType =
    | "REASONING"
    | "OBSERVATION"
    | "EVIDENCE"
    | "DELIBERATION"
    | "PLANNING"
    | "MEMORY_RETRIEVAL";

export interface MysticOSArchitectImprovementProposal {

    proposalId:string;

    architectId:string;

    capabilityId:string;

    improvementType:MysticOSImprovementType;

    currentBehavior:string;

    proposedBehavior:string;

    rationale:string;

    expectedBenefit:number;

    risk:number;

    evidenceIds:string[];

    governanceStatus:
        | "PENDING"
        | "ALLOW"
        | "REVIEW"
        | "DENY";

    createdAt:number;

    sealed:boolean;

}
