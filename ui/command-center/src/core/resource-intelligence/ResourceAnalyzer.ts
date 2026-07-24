// src/core/resource-intelligence/ResourceAnalyzer.ts


import type {

    ResourceMetric

}

from "./ResourceMetric";





export class ResourceAnalyzer {



analyze(

    metric:ResourceMetric

){



    const availability =


        metric.amount > 0

        ?

        metric.amount / 

        (

            metric.demand || 1

        )

        :

        0;





    return {


        resourceId:

        metric.resourceId,



        availability,



        status:

        availability >= 1

        ?

        "stable"

        :

        "shortage"



    };



}



}