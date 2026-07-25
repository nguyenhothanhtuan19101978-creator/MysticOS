// src/core/intelligence/runtime/AgentMonitor.ts


import {
    agentRegistry
} from "../../ai/AgentRegistry";



export interface AgentRuntimeStatus {


    total:number;


    agents:{
        id:string;

        name:string;

        status:string;

    }[];

}




export class AgentMonitor {



    inspect():
    AgentRuntimeStatus {



        const agents =
            agentRegistry.getAll();




        return {


            total:
                agents.length,



            agents:
                agents.map(
                    (agent)=>({


                        id:
                            agent.id,


                        name:
                            agent.name,


                        status:
                            "ready"


                    })
                )



        };


    }


}