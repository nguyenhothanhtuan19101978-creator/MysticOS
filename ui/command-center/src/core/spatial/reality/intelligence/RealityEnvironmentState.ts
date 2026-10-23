export interface RealityEnvironmentState {

    realityId:string;

    awarenessLevel:number;

    activeEntities:number;

    environmentStatus:
        | "idle"
        | "active"
        | "evolving";

    timestamp:number;
}
