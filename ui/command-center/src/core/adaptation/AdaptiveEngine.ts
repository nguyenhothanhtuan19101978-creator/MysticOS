// src/core/adaptation/AdaptiveEngine.ts


import {

    StrategyOptimizer

}

from "./StrategyOptimizer";



import type {

    Strategy

}

from "./Strategy";





export class AdaptiveEngine {



private optimizer:

StrategyOptimizer;





constructor(){


    this.optimizer =

        new StrategyOptimizer();


}





adapt(

    strategy:Strategy,

    performance:number

){


    return this.optimizer.optimize(

        strategy,

        performance

    );


}





evaluate(

    strategy:Strategy

){


    return {


        strategy:


        strategy.name,


        efficiency:


        strategy.efficiency,


        priority:


        strategy.priority



    };



}



}