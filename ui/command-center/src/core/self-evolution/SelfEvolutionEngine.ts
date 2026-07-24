// src/core/self-evolution/SelfEvolutionEngine.ts


import {

    EvolutionAnalyzer

}

from "./EvolutionAnalyzer";


import {

    AdaptationEngine

}

from "./AdaptationEngine";


import type {

    EvolutionMetric

}

from "./EvolutionMetric";





export class SelfEvolutionEngine {



private analyzer:

EvolutionAnalyzer;



private adaptation:

AdaptationEngine;





constructor(){


    this.analyzer =

        new EvolutionAnalyzer();



    this.adaptation =

        new AdaptationEngine();



}





evaluate(

    metric:EvolutionMetric

){


    return this.analyzer.analyze(

        metric

    );


}





adapt(

    evolutionScore:number

){


    return this.adaptation.adapt(

        evolutionScore

    );


}



}