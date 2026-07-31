// src/core/security/intelligence/analyzer/ThreatAnalyzerAdapter.ts


import type {

    SecurityEventRecord

}
from "../../events/SecurityEventTypes";


import {

    adaptiveThreatAnalyzer

}
from "./AdaptiveThreatAnalyzer";



import type {

    ThreatSignal

}
from "../../events/ThreatSignalTypes";






export class ThreatAnalyzerAdapter {



    analyze(

        event:SecurityEventRecord,

        historicalScore:number = 0

    ):ThreatSignal {



        return adaptiveThreatAnalyzer.analyze(

            event,

            historicalScore

        );


    }


}





export const threatAnalyzerAdapter =

    new ThreatAnalyzerAdapter();
