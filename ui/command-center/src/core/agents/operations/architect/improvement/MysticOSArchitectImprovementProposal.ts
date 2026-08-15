export interface MysticOSArchitectImprovementProposal {

    proposalId:string;

    opportunityId:string;

    pairId:string;

    capabilityId:string;

    objective:string;

    expectedImprovement:number;

    evidenceIds:string[];

    riskScore:number;

    proposedBy:string[];

    requiresDeliberation:boolean;

    requiresGovernance:boolean;

    status:
        "PROPOSED"
        | "DELIBERATION_REQUIRED"
        | "GOVERNANCE_REQUIRED"
        | "EXECUTION_READY"
        | "BLOCKED";

    createdAt:number;

    sealed:boolean;

}
