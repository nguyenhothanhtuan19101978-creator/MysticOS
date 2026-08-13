export interface RealityCoordinationProposal {


civilizationId:string;


coordinationMode:
| "observe"
| "align"
| "synchronize";


confidence:number;


requiresGovernance:boolean;


timestamp:number;


}
