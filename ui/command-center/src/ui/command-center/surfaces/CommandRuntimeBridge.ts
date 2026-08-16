import type {
    CommandIntent
}
from "./CommandIntentContract";


import type {
    RuntimeProtocolRequest
}
from "../../../core/runtime/protocol/RuntimeProtocolRequest";


import {
    RuntimeProtocolConstitutionGuard
}
from "../../../core/constitution/runtime/RuntimeProtocolConstitutionGuard";



export interface CommandExecutionResult {


    status:
        string;


    message:
        string;

}



export class CommandRuntimeBridge {


    private readonly guard:
        RuntimeProtocolConstitutionGuard;



    constructor(){

        this.guard =
            new RuntimeProtocolConstitutionGuard();

    }




    execute(

        intent:
            CommandIntent

    ):
    CommandExecutionResult {



        const request:
            RuntimeProtocolRequest = {


            id:
                intent.id,


            operation:
                intent.action,


            source:
                intent.source,


            createdAt:
                intent.createdAt,


            metadata:
                intent.metadata

        };



        const decision =
            this.guard.evaluate(
                request
            );



        return {


            status:
                decision.status,


            message:
                decision.reason


        };


    }


}