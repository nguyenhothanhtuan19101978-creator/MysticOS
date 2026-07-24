// src/core/optimizer/RuleAnalyzer.ts


import type {

    RuleMetric

}

from "./RuleMetric";





export class RuleAnalyzer {



analyze(

    metric:RuleMetric

){


    const score =


        metric.successRate * 0.5

        +

        metric.impact * 0.5;





    return {


        ruleId:

        metric.ruleId,


        score,


        status:

        score >= 0.7

        ?

        "effective"

        :

        "needs-improvement"



    };


}



}