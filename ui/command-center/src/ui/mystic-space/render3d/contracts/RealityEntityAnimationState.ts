export type RealityAnimationType =

    | "pulse"
    | "float"
    | "rotate"
    | "energy";



export interface RealityEntityAnimationState {


entityId:string;


animation:RealityAnimationType;


speed:number;


intensity:number;


}
