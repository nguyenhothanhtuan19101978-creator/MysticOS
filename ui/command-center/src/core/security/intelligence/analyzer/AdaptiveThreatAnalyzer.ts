// src/core/security/intelligence/analyzer/AdaptiveThreatAnalyzer.ts


import type {

    SecurityEventRecord

}
from "../../events/SecurityEventTypes";


import {

    securityThreatConfidenceService

}
from "../confidence/SecurityThreatConfidenceService";



import type {

    ThreatSignal

}

from "../../events/ThreatSignalTypes";






export class AdaptiveThreatAnalyzer {



    analyze(

        event:SecurityEventRecord,

        historicalScore:number = 0

    ):ThreatSignal {



        const confidence =

            securityThreatConfidenceService.evaluate(

                event.id,

                event.severity,

                historicalScore

            );





        return {


            id:

                crypto.randomUUID(),



            sourceEventId:

                event.id,



            level:

                confidence.level === "HIGH"

                    ? "HIGH"

                    :

                confidence.level === "MEDIUM"

                    ? "MEDIUM"

                    : "LOW",



            description:

                "Adaptive threat analysis: "

                +

                confidence.level

                +

                " confidence=",


            timestamp:

                Date.now()


        };


    }


}





export const adaptiveThreatAnalyzer =

    new AdaptiveThreatAnalyzer();
