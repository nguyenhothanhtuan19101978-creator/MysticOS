// src/core/growth-intelligence/CivilizationGrowthEngine.ts


import {

    GrowthAnalyzer

}

from "./GrowthAnalyzer";


import {

    EvolutionStrategy

}

from "./EvolutionStrategy";


import type {

    GrowthMetric

}

from "./GrowthMetric";





export class CivilizationGrowthEngine {



private analyzer:

GrowthAnalyzer;



private strategy:

EvolutionStrategy;





constructor(){


    this.analyzer =

        new GrowthAnalyzer();



    this.strategy =

        new EvolutionStrategy();



}





evaluate(

    metric:GrowthMetric

){


    return this.analyzer.analyze(

        metric

    );


}





plan(

    growthScore:number

){


    return this.strategy.generate(

        growthScore

    );


}



}