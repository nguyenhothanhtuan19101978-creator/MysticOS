import {
    RuntimeHealingRequest
} from "./RuntimeSelfHealingGovernanceBridge";


import {
    runtimeEventStore
} from "../../../src/core/events/RuntimeEventStore";






export class RuntimeHealingRequestEventBridge {





    publish(

        request:RuntimeHealingRequest

    ):void {



        runtimeEventStore.publish({

            id:

                crypto.randomUUID(),



            type:

                "RUNTIME_HEALING_REQUEST",



            source:

                "RuntimeHealingGovernance",



            message:

                request.reason,



            timestamp:

                Date.now(),



            payload: {


                permission:

                    request.permission,



                severity:

                    request.severity,



                action:

                    request.action


            }


        });



    }




}