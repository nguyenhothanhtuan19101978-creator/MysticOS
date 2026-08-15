export interface OperationalExecutionRequest {

    requestId:string;

    governanceDecisionId:string;

    planId:string;

    status:
    | "CREATED"
    | "APPROVED"
    | "BLOCKED";

}
