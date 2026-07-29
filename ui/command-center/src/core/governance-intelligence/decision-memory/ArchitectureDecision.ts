export type ArchitectureDecisionStatus =
    | "approved"
    | "deprecated"
    | "rejected";


export type ArchitectureDecisionType =
    | "LAYER_EXCEPTION"
    | "DEPENDENCY_EXCEPTION"
    | "BASELINE_CHANGE";


export interface ArchitectureDecision {


    id: string;


    type:
        ArchitectureDecisionType;


    target:
        string;


    status:
        ArchitectureDecisionStatus;


    reason:
        string;


    createdAt:
        number;


    approvedAt?:
        number;


}
