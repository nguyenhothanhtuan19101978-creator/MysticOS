import {

    MCKAgentExecutionBinder

} from "../MCKAgentExecutionBinder";



export class MCKAgentExecutionBindingTest {


    run(){


        const binder =
            new MCKAgentExecutionBinder();



        const result =
            binder.execute({

                sessionId:
                    "SESSION-AUTO-017",


                mckId:
                    "MCK-AUTO-017.2",


                step:
                    "EXECUTION_BINDING",


                timestamp:
                    Date.now()

            });



        return {


            success:
                result.executed
                &&
                result.status === "SUCCESS",


            executionId:
                result.executionId

        };

    }

}