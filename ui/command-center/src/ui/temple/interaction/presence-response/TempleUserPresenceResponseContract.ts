export type TempleUserPresenceState =

    | "ACTIVE"
    | "IDLE"
    | "FOCUSED"
    | "RETURNING"
    | "UNKNOWN";



export interface TemplePresenceResponse {


    surfaceId:string;


    presence:

    TempleUserPresenceState;


    response:string;


    timestamp:number;


}
