export type TransitionPhase =

    | "IDLE"
    | "PORTAL_OPENING"
    | "SPATIAL_SHIFT"
    | "ARRIVED";


export interface SpatialTransitionState {

    sourceRealm:string;

    targetRealm:string;

    phase:TransitionPhase;

    energy:number;

}



export const CurrentSpatialTransition:

SpatialTransitionState =

{

sourceRealm:
"Command Nexus",

targetRealm:
"Future Civilization Realm",

phase:
"PORTAL_OPENING",

energy:
90

};
