// src/core/governance-intelligence/IntelligenceEngine.ts


import {

    RiskDetector

}

from "./RiskDetector";


import {

    GovernancePredictor

}

from "./GovernancePredictor";

import type {
    GovernanceHistorySignal,
    GovernanceRiskMetric
}
from "./contracts";



export class IntelligenceEngine {



private riskDetector:

RiskDetector;



private predictor:

GovernancePredictor;





constructor(){


    this.riskDetector =

        new RiskDetector();



    this.predictor =

        new GovernancePredictor();



}





analyze(
    history: GovernanceHistorySignal[],
    metrics: GovernanceRiskMetric[]
){



    return {


        prediction:

        this.predictor.predict(

            history

        ),



        risk:

        this.riskDetector.detect(

            metrics

        ),



        timestamp:

        Date.now()



    };



}



}