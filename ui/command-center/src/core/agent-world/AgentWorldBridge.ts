import type { AgentEntity } from "./AgentEntity";
import { AgentRegistry } from "./AgentRegistry";





export class AgentWorldBridge {



private registry:

AgentRegistry;





constructor(){


    this.registry =

        new AgentRegistry();


}





attach(

    entity: AgentEntity

){


    this.registry.register(

        entity

    );


}





agents(){

    return this.registry.all();

}



}