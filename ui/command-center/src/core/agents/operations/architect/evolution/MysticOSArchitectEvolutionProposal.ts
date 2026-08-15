export type MysticOSEvolutionScope =
    | "CAPABILITY"
    | "REASONING"
    | "OBSERVATION"
    | "MEMORY"
    | "DELIBERATION"
    | "PLANNING";

export interface MysticOSArchitectEvolutionProposal {

    proposalId:string;

    architectId:string;

    pairId:string;

    scope:MysticOSEvolutionScope;

    currentCapability:string;

    targetCapability:string;

    rationale:string;

    evidenceIds:string[];

    expectedBenefit:number;

    operationalRisk:number;

    constitutionalRisk:number;

    reversibility:number;

    governanceStatus:
        | "PENDING"
        | "ALLOW"
        | "REVIEW"
        | "DENY";

    createdAt:number;

    sealed:boolean;

}
