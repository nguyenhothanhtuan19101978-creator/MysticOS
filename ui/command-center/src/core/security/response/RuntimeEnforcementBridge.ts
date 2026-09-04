import type {

    RuntimeEnforcementRequest

}
from "./RuntimeEnforcementTypes";



import type {

    RuntimeActionEvent

}
from "./RuntimeActionEventTypes";



import {

    runtimeCommandBus

}
from "../../commands/RuntimeCommandBus";



function mapSecurityActionToCommand(

    action:string

):string {


    switch(action){


        case "FREEZE_RESOURCE":

            return "SECURITY_FREEZE_RESOURCE";



        case "LIMIT_ACCESS":

            return "SECURITY_LIMIT_ACCESS";



        case "REQUEST_REVIEW":

            return "SECURITY_REQUEST_REVIEW";



        case "LOG_ONLY":

            return "SECURITY_LOG";



        default:

            return "SECURITY_UNKNOWN";

    }

}





export class RuntimeEnforcementBridge {



    createActionEvent(

        request:RuntimeEnforcementRequest

    ):RuntimeActionEvent {


        return {


            id:

                crypto.randomUUID(),


            enforcementRequest:

                request,


            status:

                "CREATED",


            createdAt:

                Date.now()


        };


    }




    dispatchAction(

        actionEvent:RuntimeActionEvent

    ):void {



        
        const enforcementRequest =
            actionEvent.enforcementRequest;

        if (
            enforcementRequest.status !==
            "AUTHORIZED"
        ) {

            return;

        }

        if (
            !enforcementRequest
                .responsePlan
                .approved
        ) {

            return;

        }
const command = {


            id:

                "security-command-"
                +
                actionEvent.id,



            type:

                mapSecurityActionToCommand(

                    actionEvent
                        .enforcementRequest
                        .responsePlan
                        .action

                ),



            source:

                "SECURITY_RUNTIME",



            timestamp:

                Date.now(),



            payload:

                actionEvent


        };



        runtimeCommandBus.dispatch(

            command

        );


    }


}





export const runtimeEnforcementBridge =

    new RuntimeEnforcementBridge();

