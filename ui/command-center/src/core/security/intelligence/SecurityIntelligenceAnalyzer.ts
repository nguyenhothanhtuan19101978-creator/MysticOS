import type {

    ThreatPatternRecord

}
from "./ThreatPatternTypes";



import type {

    SecurityInsight

}
from "./SecurityInsightTypes";





export class SecurityIntelligenceAnalyzer {



    analyze(

        pattern:ThreatPatternRecord

    ):SecurityInsight {



        const level =

            pattern.occurrenceCount > 10

                ? "HIGH"

                : "MEDIUM";





        const confidence =

            Math.min(

                pattern.occurrenceCount / 10,

                1

            );





        return {


            id:

                crypto.randomUUID(),


            patternId:

                pattern.id,


            level,


            confidence,


            message:

                "Threat pattern analyzed",


            createdAt:

                Date.now()


        };


    }


}





export const securityIntelligenceAnalyzer =

    new SecurityIntelligenceAnalyzer();
