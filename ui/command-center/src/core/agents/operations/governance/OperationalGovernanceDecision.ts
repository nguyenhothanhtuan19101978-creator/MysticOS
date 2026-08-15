export interface OperationalGovernanceDecision {


decisionId:string;


status:
| "ALLOW"
| "REVIEW"
| "BLOCK";


confidence:number;


}

