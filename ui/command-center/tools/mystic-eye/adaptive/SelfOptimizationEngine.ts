import {
    SelfOptimizationLoop
}
from "./SelfOptimizationLoop";


interface OptimizationContext {

    interval?: number;

    attention?: string;

}


export class SelfOptimizationEngine {


    optimize(
        context: OptimizationContext
    ): SelfOptimizationLoop {


        let newInterval =
            context.interval
            ??
            5000;


        let reason =
            "No optimization needed";


        if (
            context.attention
            &&
            context.attention
            ===
            "HIGH"
        ) {


            newInterval =
                Math.max(
                    1000,
                    newInterval - 500
                );


            reason =
                "High attention efficiency improvement";


        }


        const result:
            SelfOptimizationLoop = {


            source:
                "MYSTIC_EYE",


            type:
                "SELF_OPTIMIZATION_LOOP",


            optimization:
                {


                    previousInterval:
                        context.interval
                        ??
                        5000,


                    newInterval,


                    reason


                },


            authority:
                "PERCEPTION_ONLY"


        };


        return result;


    }


}