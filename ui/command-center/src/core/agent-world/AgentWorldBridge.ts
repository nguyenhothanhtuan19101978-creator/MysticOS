import {

    AgentRegistry

}

from "./AgentRegistry";





export class AgentWorldBridge {



private registry:

AgentRegistry;





constructor(){


    this.registry =

        new AgentRegistry();


}





attach(

    entity:any

){


    this.registry.register(

        entity

    );


}





agents(){

    return this.registry.all();

}



}