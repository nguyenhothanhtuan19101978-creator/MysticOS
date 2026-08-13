export interface RealityForesightPattern {

civilizationId:string;

signals:number;

trend:
| "stable"
| "emerging"
| "accelerating";

confidence:number;

timestamp:number;

}
