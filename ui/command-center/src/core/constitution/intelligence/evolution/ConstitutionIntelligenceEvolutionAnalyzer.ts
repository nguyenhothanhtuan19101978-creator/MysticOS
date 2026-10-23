import type {

    IntelligenceCapabilityMetric,

    ConstitutionIntelligenceEvolutionReport

} from "./ConstitutionIntelligenceEvolutionContract";



export class ConstitutionIntelligenceEvolutionAnalyzer {



    analyze(

        constitutionId:

            string,

        capabilities:

            IntelligenceCapabilityMetric[]

    ):

        ConstitutionIntelligenceEvolutionReport {



        const maturity =

            capabilities.length === 0

                ? 0

                :

                capabilities.reduce(

                    (

                        total,

                        item

                    ) =>

                        total + item.score,

                    0

                )

                /

                capabilities.length;





        let stage:

            "FOUNDATION"

            | "GROWING"

            | "MATURE"

            | "ADVANCED";





        if(maturity >= 0.9){

            stage =

                "ADVANCED";

        }

        else if(maturity >= 0.75){

            stage =

                "MATURE";

        }

        else if(maturity >= 0.5){

            stage =

                "GROWING";

        }

        else {

            stage =

                "FOUNDATION";

        }





        return {


            constitutionId,


            stage,


            maturityIndex:

                maturity,


            capabilities,


            generatedAt:

                Date.now()

        };

    }

}