import type {
    GovernanceInsight
} from "../GovernanceInsight";


import {
    governanceInsightAggregator
} from "../insight";


import {
    RiskDetector
} from "../RiskDetector";




export class GovernanceRiskBridge {



    private detector:
        RiskDetector;



    constructor(){


        this.detector =
            new RiskDetector();


    }





    evaluate(

        insights: GovernanceInsight[]

    ){



        const metrics =
            governanceInsightAggregator
                .aggregate(
                    insights
                );



        return this.detector
            .detect(
                metrics
            );


    }



}



export const governanceRiskBridge =
    new GovernanceRiskBridge();

