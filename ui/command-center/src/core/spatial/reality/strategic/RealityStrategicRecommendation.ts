export interface RealityStrategicRecommendation {


civilizationId:string;


strategy:
| "preserve"
| "adapt"
| "transform";


confidence:number;


evidence:number;


requiresGovernance:boolean;


timestamp:number;


}
