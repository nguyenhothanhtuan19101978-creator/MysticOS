import type {

    AgentEntity

}

from "./AgentEntity";





export class AgentRegistry {



private agents:

Map<string,AgentEntity>

=

new Map();





register(

    entity:AgentEntity

){


    this.agents.set(

        entity.id,

        entity

    );


}





remove(

    id:string

){


    this.agents.delete(

        id

    );


}





get(

    id:string

){


    return this.agents.get(

        id

    );

}





all(){

    return [

        ...this.agents.values()

    ];

}



}