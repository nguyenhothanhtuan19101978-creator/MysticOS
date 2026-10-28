import {
    runtimeEventStore
} from "../../../src/core/events/RuntimeEventStore";



export type RuntimeHealingLifecycleStatus =

    | "REQUESTED"

    | "STARTED"

    | "COMPLETED"

    | "FAILED";





export interface RuntimeHealingLifecycleEvent {


    status:
        RuntimeHealingLifecycleStatus;


    message:
        string;


    payload?:
        unknown;


}






export class RuntimeHealingLifecycleBridge {





    publish(

        event:
        RuntimeHealingLifecycleEvent

    ):void {




        runtimeEventStore.publish({


            id:

                crypto.randomUUID(),



            type:

                `RUNTIME_HEALING_${event.status}`,



            source:

                "RuntimeHealingLifecycle",



            message:

                event.message,



            timestamp:

                Date.now(),



            payload:

                event.payload


        });



    }





}