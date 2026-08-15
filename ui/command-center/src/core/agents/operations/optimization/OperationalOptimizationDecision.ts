export interface OperationalOptimizationDecision {


proposalId:string;


status:
| "ALLOW"
| "REVIEW"
| "DENY";


reason:string;


}

