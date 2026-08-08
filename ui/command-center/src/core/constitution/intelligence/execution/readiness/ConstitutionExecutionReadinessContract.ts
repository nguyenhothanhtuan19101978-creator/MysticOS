export type ExecutionReadinessStatus =

    | "READY"

    | "REVIEW_REQUIRED"

    | "NOT_READY";



export interface ConstitutionExecutionReadiness {


    entityId:

        string;


    planId:

        string;


    status:

        ExecutionReadinessStatus;


    confidence:

        number;


    reasons:

        string[];


    createdAt:

        number;

}