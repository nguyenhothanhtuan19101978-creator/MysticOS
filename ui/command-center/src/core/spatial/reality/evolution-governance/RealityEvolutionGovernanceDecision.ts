export interface RealityEvolutionGovernanceDecision {


civilizationId:string;


approved:boolean;


decision:
| "allow"
| "review"
| "deny";


reason:string;


timestamp:number;


}
