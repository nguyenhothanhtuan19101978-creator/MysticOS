export type RealityPortalStatus =

    | "DORMANT"
    | "CHARGING"
    | "OPENING"
    | "ACTIVE";


export interface RealityPortalState {

    status:RealityPortalStatus;

    sourceReality:string;

    targetReality:string;

    portalEnergy:number;

    transitionLevel:number;

}



export const CurrentRealityPortal:

RealityPortalState =

{

status:
"ACTIVE",

sourceReality:
"Mystic Temple Reality",

targetReality:
"Future Civilization Realm",

portalEnergy:
98,

transitionLevel:
95

};
