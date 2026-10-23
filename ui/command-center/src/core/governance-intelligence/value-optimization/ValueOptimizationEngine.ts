import type {

    ValueMetric

}

from "./ValueMetric";


import type {

    ValueScore

}

from "./ValueScore";





export class ValueOptimizationEngine {



    evaluate(

        metric:ValueMetric

    ):

    ValueScore {



        const score =

            metric.benefit

            +

            metric.strategicAlignment

            -

            metric.cost;



        return {


            targetId:

                metric.targetId,


            score,


            classification:

                score > 0

                ?

                "High Value"

                :

                "Needs Optimization",


            timestamp:

                Date.now()



        };


    }



}





export const valueOptimizationEngine =

    new ValueOptimizationEngine();

