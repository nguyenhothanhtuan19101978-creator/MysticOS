export type MemoryStatus =
    | "approved"
    | "rejected"
    | "review";


export interface GovernanceDecision {

    status:MemoryStatus;

    reason:string;

}
