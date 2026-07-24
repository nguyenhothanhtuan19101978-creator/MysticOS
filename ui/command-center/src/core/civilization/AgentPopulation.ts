// src/core/civilization/AgentPopulation.ts


export interface AgentEntity {


    id:string;


    role:string;


    intelligence:number;


    status:string;


}





export class AgentPopulation {



private agents:

AgentEntity[]

=

[];





register(

    agent:AgentEntity

){


    this.agents.push(

        agent

    );


}





count(){

    return this.agents.length;

}





all(){

    return [

        ...this.agents

    ];

}



}