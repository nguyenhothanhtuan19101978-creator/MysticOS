/**
 * MysticOS Agent Registry
 *
 * Manage registered agents
 */


export interface RegisteredAgent {


    id:string;


    name:string;


    version:string;


    active:boolean;


}







export class AgentRegistry {



    private agents:
        RegisteredAgent[] = [];







    register(

        agent:RegisteredAgent

    ){


        this.agents.push(
            agent
        );


    }







    getAgent(

        id:string

    ){


        return this.agents.find(

            agent =>

            agent.id === id

        );


    }







    list(){

        return [

            ...this.agents

        ];

    }


}