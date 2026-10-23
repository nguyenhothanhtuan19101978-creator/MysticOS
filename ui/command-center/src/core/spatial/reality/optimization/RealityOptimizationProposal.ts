export interface RealityOptimizationProposal {


civilizationId:string;


optimization:
| "maintain"
| "improve"
| "restructure";


expectedGain:number;


confidence:number;


requiresGovernance:boolean;


timestamp:number;


}
