export interface OperationalPlanningGovernanceDecision {


    recommendationId:string;


    decision:
    | "ALLOW"
    | "REVIEW"
    | "BLOCK";


    reason:string;


}
