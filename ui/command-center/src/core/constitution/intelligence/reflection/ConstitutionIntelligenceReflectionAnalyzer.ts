import type {

    ConstitutionReflectionMetric,

    ConstitutionIntelligenceReflectionReport

} from "./ConstitutionIntelligenceReflectionContract";



export class ConstitutionIntelligenceReflectionAnalyzer {



    analyze(

        constitutionId:

            string,

        metrics:

            ConstitutionReflectionMetric[]

    ):

        ConstitutionIntelligenceReflectionReport {



        const score =

            metrics.length === 0

                ? 0

                :

                metrics.reduce(

                    (

                        total,

                        item

                    ) =>

                        total + item.value,

                    0

                )

                /

                metrics.length;





        let status:

            "HEALTHY"

            | "WARNING"

            | "DEGRADED";





        if(score >= 0.8){

            status =

                "HEALTHY";

        }

        else if(score >= 0.5){

            status =

                "WARNING";

        }

        else {

            status =

                "DEGRADED";

        }





        return {


            constitutionId,


            status,


            intelligenceScore:

                score,


            metrics,


            recommendation:

                status === "HEALTHY"

                    ? "Continue intelligence monitoring"

                    : "Governance review recommended",


            generatedAt:

                Date.now()

        };

    }

}