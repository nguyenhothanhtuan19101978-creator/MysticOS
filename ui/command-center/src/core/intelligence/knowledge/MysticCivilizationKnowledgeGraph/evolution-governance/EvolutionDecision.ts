export type EvolutionDecisionStatus =

    | "PENDING"
    | "APPROVED"
    | "REJECTED"
    | "REVIEW";


export interface EvolutionDecision {

    status:EvolutionDecisionStatus;

    reason:string;

}
