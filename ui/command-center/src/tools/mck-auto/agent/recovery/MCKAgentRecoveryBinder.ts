import type {

    MCKAgentRecoveryRequest,

    MCKAgentRecoveryResult

} from "./MCKAgentRecoveryBindingContract";



export class MCKAgentRecoveryBinder {



    recover(

        request:
            MCKAgentRecoveryRequest

    ):
        MCKAgentRecoveryResult {



        if(
            !request.executionId
        ){

            return {

                recovered:
                    false,

                action:
                    "NONE",

                checkpointRestored:
                    "",

                timestamp:
                    Date.now()

            };

        }



        return {


            recovered:
                true,


            action:
                "ROLLBACK",


            checkpointRestored:
                request.checkpointId,


            timestamp:
                Date.now()

        };

    }

}