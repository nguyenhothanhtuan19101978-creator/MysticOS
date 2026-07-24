// src/core/optimizer/RuleOptimizer.ts


import {

    RuleAnalyzer

}

from "./RuleAnalyzer";


import type {

    RuleMetric

}

from "./RuleMetric";


import type {

    OptimizationResult

}

from "./OptimizationResult";





export class RuleOptimizer {



private analyzer:

RuleAnalyzer;





constructor(){


    this.analyzer =

        new RuleAnalyzer();


}





optimize(

    metric:RuleMetric

):OptimizationResult {



    const analysis =

        this.analyzer.analyze(

            metric

        );





    const improved =

        analysis.status ===

        "needs-improvement";





    return {


        ruleId:

        metric.ruleId,



        improved,



        previousScore:

        analysis.score,



        newScore:

        improved

        ?

        Math.min(

            1,

            analysis.score + 0.2

        )

        :

        analysis.score,



        recommendation:

        improved

        ?

        "Adjust rule parameters"

        :

        "Maintain current rule",



        timestamp:

        Date.now()



    };



}



}