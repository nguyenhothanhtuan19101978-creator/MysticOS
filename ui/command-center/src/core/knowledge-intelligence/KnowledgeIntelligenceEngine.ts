// src/core/knowledge-intelligence/KnowledgeIntelligenceEngine.ts


import {

    KnowledgeAnalyzer

}

from "./KnowledgeAnalyzer";


import type {

    KnowledgeMetric

}

from "./KnowledgeMetric";





export class KnowledgeIntelligenceEngine {



private analyzer:

KnowledgeAnalyzer;





constructor(){


    this.analyzer =

        new KnowledgeAnalyzer();


}





evaluate(

    metric:KnowledgeMetric

){


    return this.analyzer.analyze(

        metric

    );


}





classify(

    score:number

){



    return {


        category:

        score >= 0.8

        ?

        "core"

        :

        score >= 0.5

        ?

        "support"

        :

        "archive"



    };



}



}