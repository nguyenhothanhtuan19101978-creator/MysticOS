export interface RealityDecisionRecommendation {


civilizationId:string;


decision:
| "observe"
| "proceed"
| "reconsider";


confidence:number;


requiresGovernance:boolean;


timestamp:number;


}
