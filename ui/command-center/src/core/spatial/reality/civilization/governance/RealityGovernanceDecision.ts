export interface RealityGovernanceDecision {


entityId:string;


decision:
| "allowed"
| "review"
| "blocked";


reason:string;


timestamp:number;


}
