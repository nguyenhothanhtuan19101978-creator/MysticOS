import type {

    ConstitutionExecutionContext

} from "../ConstitutionExecutionContextContract";


import type {

    ConstitutionExecutionReadiness

} from "./ConstitutionExecutionReadinessContract";



export class ConstitutionExecutionReadinessIntelligenceEngine {



    analyze(

        context:

            ConstitutionExecutionContext

    ):

        ConstitutionExecutionReadiness {



        const reasons:

            string[] = [];





        const hasRequirements =

            context.requirements.length > 0;





        if(

            hasRequirements

        ){

            reasons.push(

                "Execution requirements identified"

            );

        }

        else {

            reasons.push(

                "Execution requirements missing"

            );

        }





        const ready =

            hasRequirements

            &&

            context.confidence >= 0.8;





        return {


            entityId:

                context.entityId,


            planId:

                context.planId,


            status:

                ready

                    ? "READY"

                    : "REVIEW_REQUIRED",


            confidence:

                ready

                    ? context.confidence

                    : 0.5,


            reasons,


            createdAt:

                Date.now()

        };

    }

}