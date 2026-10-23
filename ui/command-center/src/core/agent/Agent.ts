// src/core/agent/Agent.ts


import {

    AgentState

}

from "./AgentState";





export class Agent {



id:string;


name:string;


state:AgentState;



constructor(

    id:string,

    name:string

){


    this.id = id;


    this.name = name;


    this.state =

        AgentState.IDLE;


}





setState(

    state:AgentState

){


    this.state = state;


}





getState(){

    return this.state;

}


}