export type PortalTransitionState =
    | "IDLE"
    | "CHARGING"
    | "OPENING"
    | "TRAVELLING"
    | "ARRIVED";


export interface SpatialPortalState {

    state: PortalTransitionState;

    targetRealm:string;

    energy:number;

}


export const initialPortalState:
SpatialPortalState =
{
    state:"IDLE",

    targetRealm:"Founder Sanctum",

    energy:0
};
