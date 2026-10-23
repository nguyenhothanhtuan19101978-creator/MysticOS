import {
    MCKRecoveryDecisionEngine
} from "../MCKRecoveryDecisionEngine";


import {
    MCKRollbackExecutor
} from "../MCKRollbackExecutor";



export class MCKRecoveryRollbackTest {



    run(){



        const engine =
            new MCKRecoveryDecisionEngine();



        const decision =
            engine.evaluate({

                mckId:
                    "MCK-AUTO-014.5",


                failedStep:
                    "EXECUTION_STEP",


                reason:
                    "CRITICAL execution failure",


                timestamp:
                    Date.now()

            });



        const rollback =
            new MCKRollbackExecutor()
                .execute(
                    decision
                );



        return {


            success:
                rollback.restored,


            action:
                rollback.action


        };


    }


}