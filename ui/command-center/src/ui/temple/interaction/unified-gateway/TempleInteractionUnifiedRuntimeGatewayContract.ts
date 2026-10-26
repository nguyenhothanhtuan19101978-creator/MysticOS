export type TempleGatewayResult =

    | "APPROVED"
    | "BLOCKED";



export interface TempleInteractionGatewayRequest {


    surfaceId:string;


    intent:string;


}



export interface TempleInteractionGatewayResponse {


    surfaceId:string;


    result:

    TempleGatewayResult;


    intent:string;


    timestamp:number;


}
