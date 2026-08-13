export interface RealityAutonomousDecision {


entityId:string;


proposal:
| "maintain"
| "adapt"
| "evolve";


confidence:number;


requiresGovernance:boolean;


timestamp:number;


}
