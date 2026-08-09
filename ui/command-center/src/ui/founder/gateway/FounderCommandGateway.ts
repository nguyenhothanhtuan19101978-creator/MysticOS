import type {

    FounderCommandGatewayContract

}
from "./FounderCommandGatewayContract";



export interface FounderCommandRequest {


    commandId:

        string;

}



export interface FounderCommandResult {


    accepted:

        boolean;



    commandId:

        string;



    reason:

        string;

}



export function executeFounderCommandThroughGateway(

    gateway: FounderCommandGatewayContract,

    request: FounderCommandRequest

): FounderCommandResult {



    if(!gateway.enabled){


        return {


            accepted:

                false,


            commandId:

                request.commandId,


            reason:

                "Gateway disabled"

        };

    }



    if(!gateway.constitutionValidated){


        return {


            accepted:

                false,


            commandId:

                request.commandId,


            reason:

                "Constitution validation required"

        };

    }



    return {


        accepted:

            true,



        commandId:

            request.commandId,



        reason:

            "Command accepted"

    };

}