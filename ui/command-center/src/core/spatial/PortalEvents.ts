// src/core/spatial/PortalEvents.ts


export type PortalEvent =


    | "portal.hover"

    | "portal.activate"

    | "portal.open"

    | "portal.travel"

    | "portal.arrive";




export interface PortalEventPayload {


    portalId:string;


    target:string;


}