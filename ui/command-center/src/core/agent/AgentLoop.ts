// src/core/agent/AgentLoop.ts


import {

    Agent

}

from "./Agent";



import {

    AgentState

}

from "./AgentState";





export class AgentLoop {



private agent:Agent;



constructor(

    agent:Agent

){


    this.agent = agent;


}





tick(){




    this.agent.setState(

        AgentState.THINKING

    );





    console.log(

        "🤖 Agent thinking:",

        this.agent.name

    );





    this.agent.setState(

        AgentState.ACTING

    );





}





start(){


    this.tick();


}





}