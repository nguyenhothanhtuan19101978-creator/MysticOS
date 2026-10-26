export interface TempleInteractionGatewayRequest {

    surfaceId:string;

    command:string;

}



export interface TempleInteractionGatewayResponse {

    surfaceId:string;

    state:string;

    memoryStored:boolean;

}
