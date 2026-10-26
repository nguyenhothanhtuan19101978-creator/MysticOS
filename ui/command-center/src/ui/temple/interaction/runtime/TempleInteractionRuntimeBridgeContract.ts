export type TempleRuntimeEvent =

    | "INTERACTION_STARTED"
    | "INTERACTION_COMPLETED"
    | "INTERACTION_IDLE";



export interface TempleRuntimeBridgeRequest {

    surfaceId:string;

    event:TempleRuntimeEvent;

}



export interface TempleRuntimeBridgeResponse {

    accepted:boolean;

    surfaceId:string;

    event:TempleRuntimeEvent;

}
