export type RealityOverlayType =

    | "entity"
    | "energy"
    | "intelligence"
    | "civilization";



export interface RealitySpatialOverlayState {


id:string;


type:RealityOverlayType;


visible:boolean;


}

