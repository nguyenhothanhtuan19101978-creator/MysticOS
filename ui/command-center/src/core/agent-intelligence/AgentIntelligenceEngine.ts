// src/core/agent-intelligence/AgentIntelligenceEngine.ts


import {

    AgentAnalyzer

}

from "./AgentAnalyzer";


import {

    RoleOptimizer

}

from "./RoleOptimizer";


import type {

    AgentMetric

}

from "./AgentMetric";





export class AgentIntelligenceEngine {



private analyzer:

AgentAnalyzer;



private optimizer:

RoleOptimizer;





constructor(){


    this.analyzer =

        new AgentAnalyzer();



    this.optimizer =

        new RoleOptimizer();



}





evaluate(

    metric:AgentMetric

){


    return this.analyzer.analyze(

        metric

    );


}





optimizeRole(

    agentId:string,

    role:string,

    priority:number

){


    return this.optimizer.assign(

        agentId,

        role,

        priority

    );


}



}