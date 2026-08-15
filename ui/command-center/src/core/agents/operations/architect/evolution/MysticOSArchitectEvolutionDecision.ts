export type MysticOSEvolutionDecision =
    | "ALLOW"
    | "REVIEW"
    | "DENY";

export interface MysticOSArchitectEvolutionDecision {

    decisionId:string;

    proposalId:string;

    decision:MysticOSEvolutionDecision;

    evidenceScore:number;

    riskScore:number;

    constitutionalIntegrity:boolean;

    reason:string;

    createdAt:number;

    sealed:boolean;

}
