/**
 * MysticOS Recommendation Runner
 *
 * MXA-AUTO-002.B.2
 */


import {
    RecommendationEvidenceConnector
}
from "./RecommendationEvidenceConnector";


import {
    RecommendationEngine
}
from "./RecommendationEngine";


export class RecommendationRunner {



    run(
        bootstrapReport:any
    ){


        const evidence =
            new RecommendationEvidenceConnector()
                .connect(
                    bootstrapReport
                );


        const recommendations =
            new RecommendationEngine()
                .analyze(
                    evidence.evidence
                );


        return {


            evidence,


            recommendations,


            authority:
                "FOUNDER_DECISION_REQUIRED"


        };


    }


}
