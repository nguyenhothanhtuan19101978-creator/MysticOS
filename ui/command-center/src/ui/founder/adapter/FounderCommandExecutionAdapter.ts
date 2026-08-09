import {

    executeFounderCommandThroughGateway

}
from "../gateway/FounderCommandGateway";


import type {

    FounderCommandGatewayContract

}
from "../gateway/FounderCommandGatewayContract";



export function executeFounderOperation(

    gateway: FounderCommandGatewayContract,

    commandId:string

){


    return executeFounderCommandThroughGateway(

        gateway,

        {

            commandId

        }

    );

}