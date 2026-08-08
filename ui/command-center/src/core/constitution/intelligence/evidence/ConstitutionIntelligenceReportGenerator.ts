import type {

    ConstitutionEvidenceRecord

} from "./ConstitutionEvidenceFederationContract";



import type {

    ConstitutionIntelligenceReport

} from "./ConstitutionEvidenceFederationContract";



export class ConstitutionIntelligenceReportGenerator {



    generate(

        constitutionId:

            string,

        evidence:

            ConstitutionEvidenceRecord[]

    ):

        ConstitutionIntelligenceReport {



        const totalConfidence =

            evidence.reduce(

                (

                    total,

                    item

                ) =>

                    total + item.confidence,

                0

            );





        const averageConfidence =

            evidence.length === 0

                ? 0

                :

                totalConfidence /

                evidence.length;





        let health =

            "UNKNOWN";





        if(

            averageConfidence >= 0.8

        ){

            health =

                "HEALTHY";

        }

        else if(

            averageConfidence >= 0.5

        ){

            health =

                "WARNING";

        }

        else if(

            averageConfidence > 0

        ){

            health =

                "CRITICAL";

        }





        return {


            constitutionId,


            totalEvidence:

                evidence.length,


            averageConfidence,


            health,


            evidence,


            generatedAt:

                Date.now()

        };

    }

}