import {

    securityIntelligenceStore

}
from "./SecurityIntelligenceStore";


import {

    securityTrendAnalyzer

}
from "./SecurityTrendAnalyzer";


import type {

    SecurityInsight

}
from "./SecurityInsightTypes";





export class SecurityInsightEngine {



    generate():

        SecurityInsight {



        const snapshot =

            securityIntelligenceStore.getSnapshot();



        const trend =

            securityTrendAnalyzer.analyze();





        let level:

            SecurityInsight["level"] =

                "NORMAL";



        if(

            snapshot.riskScore >= 80

        ){

            level = "CRITICAL";

        }

        else if(

            snapshot.riskScore >= 50

        ){

            level = "HIGH";

        }

        else if(

            snapshot.riskScore >= 25

        ){

            level = "WARNING";

        }





        return {


            id:

                crypto.randomUUID(),



            level,


            riskScore:

                snapshot.riskScore,



            confidence:

                0.8,



            trend:

                trend.direction,



            activeThreats:

                snapshot.activeThreats,



            message:

                `Security status ${level.toLowerCase()} with ${trend.direction.toLowerCase()} trend`,



            recommendation:

                level === "CRITICAL"

                    ? "Immediate governance review required"

                    : "Continue security monitoring",



            generatedAt:

                Date.now()


        };


    }


}





export const securityInsightEngine =

    new SecurityInsightEngine();
