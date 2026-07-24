// src/core/knowledge-intelligence/KnowledgeAnalyzer.ts


import type {

    KnowledgeMetric

}

from "./KnowledgeMetric";





export class KnowledgeAnalyzer {



analyze(

    metric:KnowledgeMetric

){



    const value =


        (

            metric.usage

            +

            metric.relevance

            +

            metric.reliability

        )

        /

        3;





    return {


        knowledgeId:

        metric.knowledgeId,



        value,



        status:

        value >= 0.7

        ?

        "valuable"

        :

        "needs-improvement"



    };



}



}