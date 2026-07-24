import {

    Agent

}

from "../agent";



import type {

    AgentEntity

}

from "./AgentEntity";





export class AgentSpawner {



spawn(

    id:string,

    name:string,

    worldId:string

):AgentEntity {



    return {


        id,


        agent:

            new Agent(

                id,

                name

            ),



        worldId,



        active:true


    };


}



}