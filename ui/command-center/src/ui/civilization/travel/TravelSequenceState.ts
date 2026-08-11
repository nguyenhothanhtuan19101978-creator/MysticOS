export type TravelSequenceState =

    | "READY"
    | "CHARGING"
    | "PORTAL_OPEN"
    | "TRANSITION"
    | "ARRIVED";


export interface SpatialTravelState {

    state:TravelSequenceState;

    sourceRealm:string;

    targetRealm:string;

    progress:number;

}


export const initialSpatialTravelState:
SpatialTravelState =
{

state:"READY",

sourceRealm:
"Founder Sanctum",

targetRealm:
"Intelligence Realm",

progress:0

};
