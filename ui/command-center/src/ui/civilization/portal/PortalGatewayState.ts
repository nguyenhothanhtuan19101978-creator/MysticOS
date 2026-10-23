export type PortalStatus =

    | "CLOSED"
    | "CHARGING"
    | "OPEN"
    | "TRANSITION";


export interface PortalGatewayState {

    id:string;

    destination:string;

    status:PortalStatus;

    energy:number;

}



export const RealityPortalState:

PortalGatewayState =

{

id:
"reality-gateway",

destination:
"Future Civilization Realm",

status:
"CHARGING",

energy:
85

};
