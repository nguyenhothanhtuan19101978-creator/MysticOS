// src/core/spatial/PortalState.ts


export type PortalStatus =

    | "idle"

    | "hover"

    | "active"

    | "opening"

    | "traveling"

    | "arrived";




export interface PortalState {


    id:string;


    target:string;


    status:PortalStatus;


    activatedAt:number | null;


}