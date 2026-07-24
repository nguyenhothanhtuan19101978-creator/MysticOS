// src/core/agent/AgentController.ts


import {

    Agent

}

from "./Agent";



import {

    AgentLoop

}

from "./AgentLoop";





export class AgentController {



private loops:

Map<string,AgentLoop>

=

new Map();





register(

    agent:Agent

){



    const loop =

        new AgentLoop(

            agent

        );



    this.loops.set(

        agent.id,

        loop

    );



}





start(

    id:string

){



    const loop =

        this.loops.get(

            id

        );



    loop?.start();



}





}