import type {
    MysticAgentIdentityContract
}
from "../identity/MysticAgentIdentityContract";


import type {
    MysticAgentRegistryContract
}
from "./MysticAgentRegistryContract";



export class MysticAgentRegistry

    implements MysticAgentRegistryContract {



    private readonly agents:

        Map<string, MysticAgentIdentityContract>



        = new Map();



    registerAgent(

        agent:
            MysticAgentIdentityContract

    ):
        MysticAgentIdentityContract {



        this.agents.set(

            agent.agentId,

            agent

        );



        return agent;

    }



    unregisterAgent(

        agentId:
            string

    ):
        boolean {



        return this.agents.delete(

            agentId

        );

    }



    getAgent(

        agentId:
            string

    ):
        MysticAgentIdentityContract | undefined {



        return this.agents.get(

            agentId

        );

    }



    getAgents():

        MysticAgentIdentityContract[] {



        return Array.from(

            this.agents.values()

        );

    }


}