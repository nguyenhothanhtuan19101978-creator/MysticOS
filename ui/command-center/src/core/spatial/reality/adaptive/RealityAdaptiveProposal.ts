export interface RealityAdaptiveProposal {


civilizationId:string;


adaptation:
| "maintain"
| "optimize"
| "transform";


confidence:number;


requiresGovernance:boolean;


timestamp:number;


}
