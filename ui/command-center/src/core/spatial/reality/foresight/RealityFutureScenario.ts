export interface RealityFutureScenario {

civilizationId:string;

scenario:
| "continuity"
| "adaptation"
| "transformation";

probability:number;

timestamp:number;

}
