// src/core/growth-intelligence/GrowthAnalyzer.ts


import type {

    GrowthMetric

}

from "./GrowthMetric";





export class GrowthAnalyzer {



analyze(

    metric:GrowthMetric

){



    const growthScore =


        (

            metric.agentGrowth

            +

            metric.resourceGrowth

            +

            metric.knowledgeGrowth

            +

            metric.stability

        )

        /

        4;





    return {


        civilizationId:

        metric.civilizationId,



        growthScore,



        status:

        growthScore >= 0.7

        ?

        "expanding"

        :

        "stagnation"



    };



}



}