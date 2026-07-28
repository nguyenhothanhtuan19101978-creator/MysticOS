// src/ui/temple/society/AgentRegistry.ts


import type {

    AgentIdentity

} from "./AgentIdentity";





export class AgentRegistry {



    private agents:AgentIdentity[] = [];





    register(

        agent:AgentIdentity

    ){


        this.agents.push(agent);


    }





    list(){


        return this.agents;


    }


}