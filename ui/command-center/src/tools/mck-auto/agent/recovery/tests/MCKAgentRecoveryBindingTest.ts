import {

    MCKAgentRecoveryBinder

} from "../MCKAgentRecoveryBinder";



export class MCKAgentRecoveryBindingTest {



    run(){


        const binder =
            new MCKAgentRecoveryBinder();



        const result =
            binder.recover({

                mckId:
                    "MCK-AUTO-017.4",


                executionId:
                    "EXEC-FAILED-001",


                failureReason:
                    "Execution timeout",


                checkpointId:
                    "CHECKPOINT-017",


                timestamp:
                    Date.now()

            });



        return {


            success:
                result.recovered,


            action:
                result.action,


            checkpoint:
                result.checkpointRestored

        };

    }

}