/**
 * Agent Isolation Manager
 *
 * Protect MysticOS from compromised agents
 */


export class IsolationManager {



    private isolatedAgents:
        string[] = [];







    isolate(

        agentId:string

    ){


        if(

            !this.isolatedAgents.includes(agentId)

        ){

            this.isolatedAgents.push(

                agentId

            );

        }


    }








    release(

        agentId:string

    ){


        this.isolatedAgents =

            this.isolatedAgents.filter(

                id =>

                id !== agentId

            );


    }








    isIsolated(

        agentId:string

    ){


        return this.isolatedAgents.includes(

            agentId

        );


    }








    list(){


        return [

            ...this.isolatedAgents

        ];

    }


}