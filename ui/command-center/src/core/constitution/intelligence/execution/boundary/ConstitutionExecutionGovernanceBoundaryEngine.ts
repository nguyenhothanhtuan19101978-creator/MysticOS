import type {

    ConstitutionExecutionReadiness

} from "../readiness/ConstitutionExecutionReadinessContract";


import type {

    ConstitutionExecutionGovernanceBoundary

} from "./ConstitutionExecutionGovernanceBoundaryContract";



export class ConstitutionExecutionGovernanceBoundaryEngine {



    evaluate(

        readiness:

            ConstitutionExecutionReadiness

    ):

        ConstitutionExecutionGovernanceBoundary {



        const reasons:

            string[] = [];





        if(

            readiness.status === "READY"

        ){

            reasons.push(

                "Execution conditions satisfied"

            );


            reasons.push(

                "Governance review still required before action"

            );





            return {


                entityId:

                    readiness.entityId,


                planId:

                    readiness.planId,


                state:

                    "ALLOWED_FOR_REVIEW",


                confidence:

                    readiness.confidence,


                reasons,


                createdAt:

                    Date.now()

            };

        }





        reasons.push(

            "Execution readiness incomplete"

        );





        return {


            entityId:

                readiness.entityId,


            planId:

                readiness.planId,


            state:

                "GOVERNANCE_REQUIRED",


            confidence:

                readiness.confidence,


            reasons,


            createdAt:

                Date.now()

        };

    }

}