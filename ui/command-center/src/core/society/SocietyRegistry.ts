// src/core/society/SocietyRegistry.ts


import type {

    AgentProfile

}

from "./AgentProfile";





export class SocietyRegistry {



private members:

Map<string,AgentProfile>

=

new Map();





add(

    agent:AgentProfile

){


    this.members.set(

        agent.id,

        agent

    );


}





remove(

    id:string

){


    this.members.delete(

        id

    );


}





get(

    id:string

){


    return this.members.get(

        id

    );


}





all(){


    return [

        ...this.members.values()

    ];



}





findByRole(

    role:string

){


    return this.all().filter(

        agent =>

        agent.role === role

    );


}



}