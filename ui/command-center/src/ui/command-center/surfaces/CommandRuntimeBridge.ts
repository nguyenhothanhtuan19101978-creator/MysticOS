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

import type {
    CommandFeedback
}
from "./CommandFeedbackContract";

export type CommandExecutionResult =
    CommandFeedback;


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

    id:
        crypto.randomUUID(),


    commandId:
        intent.id,


    action:
        intent.action,


    source:
        intent.source,


    status:

        decision.status === "ALLOWED"

        ?

        "SUCCESS"

        :

        "DENIED",


    message:
        decision.reason,


    createdAt:
        Date.now()

};


    }


}