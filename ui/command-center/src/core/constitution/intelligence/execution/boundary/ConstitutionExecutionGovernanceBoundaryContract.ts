export type ExecutionBoundaryState =

    | "ALLOWED_FOR_REVIEW"

    | "GOVERNANCE_REQUIRED"

    | "BLOCKED";



export interface ConstitutionExecutionGovernanceBoundary {


    entityId:

        string;


    planId:

        string;


    state:

        ExecutionBoundaryState;


    confidence:

        number;


    reasons:

        string[];


    createdAt:

        number;

}