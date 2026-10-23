// src/core/agent-intelligence/AgentAnalyzer.ts


import type {

    AgentMetric

}

from "./AgentMetric";





export class AgentAnalyzer {



analyze(

    metric:AgentMetric

){



    const performance =


        (

            metric.intelligence

            +

            metric.efficiency

        )

        /

        2;





    return {


        agentId:

        metric.agentId,



        performance,



        status:

        performance >= 0.7

        ?

        "optimal"

        :

        "improvement-needed"



    };



}



}