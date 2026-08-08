import type {

    ConstitutionOutcomeObservation

} from "./ConstitutionOutcomeObservationContract";


import type {

    ConstitutionReflectionInsight

} from "./ConstitutionReflectionInsightContract";



export class ConstitutionReflectionIntelligenceEngine {



    analyze(

        observation:

            ConstitutionOutcomeObservation

    ):

        ConstitutionReflectionInsight {



        const matched =

            observation.expectedOutcome

            ===

            observation.observedOutcome;





        return {


            entityId:

                observation.entityId,


            planId:

                observation.planId,


            status:

                matched

                    ? "SUCCESS"

                    : "PARTIAL",


            summary:

                matched

                    ? "Observed outcome matches expected outcome"

                    : "Observed outcome differs from expectation",


            confidence:

                matched

                    ? observation.confidence

                    : observation.confidence * 0.7,


            createdAt:

                Date.now()

        };

    }

}