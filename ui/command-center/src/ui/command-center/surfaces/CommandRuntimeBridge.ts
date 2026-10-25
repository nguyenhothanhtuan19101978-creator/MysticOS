/**
 * MysticOS Command Runtime Bridge
 *
 * MCK-UI-REALITY-008
 *
 * Boundary:
 *
 * Command Intent
 *        ↓
 * Runtime Protocol Request
 *        ↓
 * Constitution Guard
 *        ↓
 * Command Feedback
 *        ↓
 * Feedback Memory Buffer
 *
 *
 * MUST NOT contain:
 * - domain execution logic
 * - persistence logic
 * - UI rendering logic
 */


import type {
    CommandIntent
}
from "./CommandIntentContract";



import type {
    CommandFeedback
}
from "./CommandFeedbackContract";



import {
    DefaultCommandFeedbackMemoryBuffer
}
from "./CommandFeedbackMemoryBuffer";



import type {
    RuntimeProtocolRequest
}
from "../../../core/runtime/protocol/RuntimeProtocolRequest";



import {
    RuntimeProtocolConstitutionGuard
}
from "../../../core/constitution/runtime/RuntimeProtocolConstitutionGuard";




export type CommandExecutionResult =
    CommandFeedback;





export class CommandRuntimeBridge {



    private readonly guard:
        RuntimeProtocolConstitutionGuard;



    private readonly memory:
        DefaultCommandFeedbackMemoryBuffer;





    constructor(){


        this.guard =
            new RuntimeProtocolConstitutionGuard();



        this.memory =
            new DefaultCommandFeedbackMemoryBuffer();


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







        const feedback:
            CommandFeedback = {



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






        this.memory.add(
            feedback
        );






        return feedback;


    }








    getFeedbackHistory():

    CommandFeedback[] {


        return this.memory.list();


    }






    getLatestFeedback():

    CommandFeedback | undefined {


        return this.memory.latest();


    }




}