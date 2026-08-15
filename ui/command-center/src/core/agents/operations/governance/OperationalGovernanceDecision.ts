export interface OperationalGovernanceDecision {


agentId:string;


action:string;


status:
| "ALLOW"
| "REVIEW"
| "DENY";


reason:string;


}

