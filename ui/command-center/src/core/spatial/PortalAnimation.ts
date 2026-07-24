// src/core/spatial/PortalAnimation.ts


export type PortalAnimationState =

    | "closed"

    | "opening"

    | "opened"

    | "traveling"

    | "closing";




export interface PortalAnimation {


    portalId:string;


    state:PortalAnimationState;


    progress:number;


}