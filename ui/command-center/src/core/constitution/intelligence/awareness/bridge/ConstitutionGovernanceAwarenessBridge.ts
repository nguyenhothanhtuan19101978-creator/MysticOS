import type {

    ConstitutionPredictiveAwarenessResult

} from "../prediction/ConstitutionPredictiveAwarenessContract";



import type {

    GovernanceAwarenessSignal

} from "./ConstitutionGovernanceAwarenessBridgeContract";



export class ConstitutionGovernanceAwarenessBridge {



    adapt(

        prediction:

            ConstitutionPredictiveAwarenessResult

    ):

        GovernanceAwarenessSignal {



        let level:

            "INFO"

            | "WARNING"

            | "CRITICAL";





        if(

            prediction.risk === "HIGH"

        ){

            level =

                "CRITICAL";

        }

        else if(

            prediction.risk === "MEDIUM"

        ){

            level =

                "WARNING";

        }

        else {

            level =

                "INFO";

        }





        return {


            signalId:

                `GOV-AWARE-${Date.now()}`,


            constitutionId:

                prediction.constitutionId,


            level,


            message:

                `Constitution awareness risk: ${prediction.risk}`,


            confidence:

                prediction.confidence,


            createdAt:

                Date.now()

        };

    }

}