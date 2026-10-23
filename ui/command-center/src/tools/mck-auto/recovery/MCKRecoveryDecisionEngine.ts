import type {
    MCKRecoveryRequest,
    MCKRecoveryDecision
} from "./MCKRecoveryContract";



export class MCKRecoveryDecisionEngine {



    evaluate(

        request:
            MCKRecoveryRequest

    ):
        MCKRecoveryDecision {



        const rollbackRequired =
            request.reason.includes(
                "CRITICAL"
            );



        return {


            action:
                rollbackRequired
                    ?
                    "ROLLBACK"
                    :
                    "RETRY",



            approved:
                true,



            reason:
                rollbackRequired
                    ?
                    "Critical failure requires rollback"
                    :
                    "Transient failure retry approved",



            timestamp:
                Date.now()


        };


    }


}