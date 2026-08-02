import {
    RuntimeGuardianDecision
} from "./RuntimeGuardianEngine";


import {
    runtimeEventStore
} from "../../../src/core/events/RuntimeEventStore";






export class RuntimeGuardianEventBridge {





    publish(

        decision:RuntimeGuardianDecision

    ):void {



        runtimeEventStore.publish({

            id:

                crypto.randomUUID(),



            type:

                "RUNTIME_GUARDIAN_DECISION",



            source:

                "RuntimeGuardian",



            message:

                decision.message,



            timestamp:

                Date.now(),



            payload: {


                action:

                    decision.action,



                severity:

                    decision.severity


            }


        });



    }





}