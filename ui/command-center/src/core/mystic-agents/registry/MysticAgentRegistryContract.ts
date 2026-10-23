import type {
    MysticAgentIdentityContract
}
from "../identity/MysticAgentIdentityContract";



export interface MysticAgentRegistryContract {


    registerAgent(

        agent:
            MysticAgentIdentityContract

    ): MysticAgentIdentityContract;



    unregisterAgent(

        agentId:
            string

    ): boolean;



    getAgent(

        agentId:
            string

    ):
        MysticAgentIdentityContract | undefined;



    getAgents():

        MysticAgentIdentityContract[];


}