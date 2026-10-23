import type {

    ConstitutionReasoningContext

} from "../ConstitutionReasoningContextContract";



import type {

    ConstitutionReasoningEvidence

} from "./ConstitutionReasoningEvidenceContract";



export class ConstitutionEvidenceBasedReasoningEngine {



    analyze(

        context:

            ConstitutionReasoningContext

    ):

        ConstitutionReasoningEvidence {



        const evidenceCount =

            context.observations.length;





        const confidence =

            Math.min(

                1,

                (

                    context.evidenceConfidence

                    +

                    evidenceCount * 0.1

                )

                /

                2

            );





        let confidenceLevel:

            "LOW"

            | "MEDIUM"

            | "HIGH";





        if(

            confidence >= 0.8

        ){

            confidenceLevel =

                "HIGH";

        }

        else if(

            confidence >= 0.5

        ){

            confidenceLevel =

                "MEDIUM";

        }

        else {

            confidenceLevel =

                "LOW";

        }





        return {


            entityId:

                context.entityId,


            evidenceCount,


            confidence,


            confidenceLevel,


            insight:

                `Reasoning generated from ${evidenceCount} observations`,


            createdAt:

                Date.now()

        };

    }

}