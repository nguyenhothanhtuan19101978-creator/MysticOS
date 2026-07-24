// src/core/adaptation/StrategyOptimizer.ts


import type {

    Strategy

}

from "./Strategy";





export class StrategyOptimizer {



optimize(

    strategy:Strategy,

    performance:number

){



    return {


        ...strategy,


        efficiency:

        Math.min(

            1,

            strategy.efficiency +

            performance * 0.1

        ),



        priority:

        Math.min(

            1,

            strategy.priority +

            performance * 0.05

        ),



        timestamp:

        Date.now()



    };



}



}