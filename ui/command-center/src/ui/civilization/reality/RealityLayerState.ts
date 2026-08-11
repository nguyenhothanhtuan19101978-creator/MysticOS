export type RealityLayerStatus =

    | "INITIALIZING"
    | "FUSING"
    | "STABLE"
    | "EVOLVING";


export interface RealityLayerState {

    status:RealityLayerStatus;

    connectedLayers:number;

    activeRealm:string;

    fusionEnergy:number;

}



export const CivilizationRealityState:

RealityLayerState =

{

status:
"FUSING",

connectedLayers:
8,

activeRealm:
"Living Civilization Reality",

fusionEnergy:
95

};
