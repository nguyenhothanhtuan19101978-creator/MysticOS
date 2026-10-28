export type MysticOSPortalTransitionType =

    | "OPEN"

    | "ENTER"

    | "ARRIVE"

    | "CLOSE";



export interface MysticOSPortalTransition {


    portalId:string;


    realmId:string;


    type:
        MysticOSPortalTransitionType;


    active:boolean;


    progress:number;


    timestamp:number;

}