import {
    RuntimeHealingExecutionResult
} from "./RuntimeHealingExecutionAdapter";


import {
    runtimeEventStore
} from "../../../src/core/events/RuntimeEventStore";







export class RuntimeHealingExecutionEventBridge {






    publish(

        result:RuntimeHealingExecutionResult

    ):void {





        runtimeEventStore.publish({

            id:

                crypto.randomUUID(),



            type:

                "RUNTIME_HEALING_EXECUTION",



            source:

                "RuntimeHealingExecution",



            message:

                result.message,



            timestamp:

                Date.now(),



            payload: {


                executed:

                    result.executed,



                timestamp:

                    result.timestamp


            }


        });



    }





}