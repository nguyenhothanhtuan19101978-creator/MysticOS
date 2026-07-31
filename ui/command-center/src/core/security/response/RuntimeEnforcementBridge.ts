import type {

    RuntimeEnforcementRequest

}
from "./RuntimeEnforcementTypes";



import type {

    RuntimeActionEvent

}
from "./RuntimeActionEventTypes";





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


}





export const runtimeEnforcementBridge =

    new RuntimeEnforcementBridge();
