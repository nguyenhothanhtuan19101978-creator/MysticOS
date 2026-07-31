// src/core/security/intelligence/confidence/SecurityThreatConfidenceService.ts


import type {

    SecurityThreatConfidence

}
from "./SecurityThreatConfidenceTypes";



export class SecurityThreatConfidenceService {



    evaluate(


        eventId:string,


        baseThreatLevel:
            "LOW"
            |
            "MEDIUM"
            |
            "HIGH",


        historicalScore:number


    ):SecurityThreatConfidence {



        let confidence = 0;



        if(baseThreatLevel === "LOW"){

            confidence = 0.3;

        }



        if(baseThreatLevel === "MEDIUM"){

            confidence = 0.6;

        }



        if(baseThreatLevel === "HIGH"){

            confidence = 0.8;

        }




        confidence += historicalScore * 0.2;



        if(confidence > 1){

            confidence = 1;

        }





        let level:

            SecurityThreatConfidence["level"] =

                "LOW";



        if(confidence >= 0.75){

            level = "HIGH";

        }

        else if(confidence >= 0.5){

            level = "MEDIUM";

        }





        return {


            eventId,


            baseThreatLevel,


            historicalScore,


            confidence,


            level,


            timestamp:

                Date.now()


        };


    }


}




export const securityThreatConfidenceService =

    new SecurityThreatConfidenceService();
