import type {
    ExecutionIntentContract
} from "./ExecutionIntentContract";



export type AuthorizationStatus =

    | "AUTHORIZED"

    | "BLOCKED";





export interface ExecutionAuthorizationResult {


    intentId:
        string;



    status:
        AuthorizationStatus;



    approved:
        boolean;



    reason:
        string;



    confidence:
        number;

}





export class ExecutionAuthorizationGate {



    authorize(

        intent:
            ExecutionIntentContract

    ):
        ExecutionAuthorizationResult {



        if (

            !intent.sourceDecisionId

        ) {


            return {


                intentId:
                    intent.intentId,


                status:
                    "BLOCKED",


                approved:
                    false,


                reason:
                    "Missing source decision reference",


                confidence:
                    0

            };

        }





        if (

            intent.confidence < 0.6

        ) {


            return {


                intentId:
                    intent.intentId,


                status:
                    "BLOCKED",


                approved:
                    false,


                reason:
                    "Execution confidence below threshold",


                confidence:
                    intent.confidence

            };

        }





        return {


            intentId:
                intent.intentId,


            status:
                "AUTHORIZED",


            approved:
                true,


            reason:
                "Execution intent authorized",


            confidence:
                intent.confidence

        };

    }

}