// src/core/governance-intelligence/IntelligenceEngine.ts


import {

    RiskDetector

}

from "./RiskDetector";


import {

    GovernancePredictor

}

from "./GovernancePredictor";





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

    history:any[],

    metrics:any[]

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