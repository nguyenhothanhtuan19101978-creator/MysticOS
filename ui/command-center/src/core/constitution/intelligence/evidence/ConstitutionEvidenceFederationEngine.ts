import type {

    ConstitutionEvidenceRecord,

    ConstitutionIntelligenceReport

} from "./ConstitutionEvidenceFederationContract";



export class ConstitutionEvidenceFederationEngine {



    federate(

        constitutionId:

            string,

        evidence:

            ConstitutionEvidenceRecord[]

    ):

        ConstitutionIntelligenceReport {



        const confidence =

            evidence.length === 0

                ? 0

                :

                evidence.reduce(

                    (

                        total,

                        item

                    ) =>

                        total + item.confidence,

                    0

                )

                /

                evidence.length;





        let health =

            "UNKNOWN";





        if(confidence >= 0.8){

            health = "HEALTHY";

        }

        else if(confidence >= 0.5){

            health = "WARNING";

        }

        else if(confidence > 0){

            health = "CRITICAL";

        }





        return {


            constitutionId,


            totalEvidence:

                evidence.length,


            averageConfidence:

                confidence,


            health,


            evidence,


            generatedAt:

                Date.now()

        };

    }

}