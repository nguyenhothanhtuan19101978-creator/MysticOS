// src/core/resource-intelligence/ResourceIntelligenceEngine.ts


import {

    ResourceAnalyzer

}

from "./ResourceAnalyzer";


import {

    AllocationStrategy

}

from "./AllocationStrategy";


import type {

    ResourceMetric

}

from "./ResourceMetric";





export class ResourceIntelligenceEngine {



private analyzer:

ResourceAnalyzer;



private strategy:

AllocationStrategy;





constructor(){


    this.analyzer =

        new ResourceAnalyzer();



    this.strategy =

        new AllocationStrategy();



}





evaluate(

    metric:ResourceMetric

){


    return this.analyzer.analyze(

        metric

    );


}





allocate(

    resourceId:string,

    amount:number,

    priority:number

){


    return this.strategy.allocate(

        resourceId,

        amount,

        priority

    );


}



}