// src/core/adaptive-intelligence/AdaptiveIntelligenceEngine.ts


import {

    EnvironmentAnalyzer

}

from "./EnvironmentAnalyzer";


import {

    AdaptationPolicy

}

from "./AdaptationPolicy";


import type {

    AdaptiveMetric

}

from "./AdaptiveMetric";





export class AdaptiveIntelligenceEngine {



private analyzer:

EnvironmentAnalyzer;



private policy:

AdaptationPolicy;





constructor(){


    this.analyzer =

        new EnvironmentAnalyzer();



    this.policy =

        new AdaptationPolicy();



}





evaluate(

    metric:AdaptiveMetric

){


    return this.analyzer.analyze(

        metric

    );


}





adapt(

    score:number

){


    return this.policy.decide(

        score

    );


}



}