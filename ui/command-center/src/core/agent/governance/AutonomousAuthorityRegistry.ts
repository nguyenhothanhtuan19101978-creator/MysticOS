import type {

    AgentCapability,
    AgentAuthority

} from "./AgentGovernanceContract";



export interface AgentAuthorityRecord {


    agentId:

        string;



    capabilities:

        AgentCapability[];



    authorities:

        AgentAuthority[];



    createdAt:

        number;



    updatedAt:

        number;

}



export class AutonomousAuthorityRegistry {



    private readonly registry:

        Map<string, AgentAuthorityRecord> =

            new Map();



    register(

        agentId:

            string,


        capabilities:

            AgentCapability[],


        authorities:

            AgentAuthority[]

    ): AgentAuthorityRecord {



        const now =

            Date.now();



        const record:

            AgentAuthorityRecord = {


            agentId,


            capabilities,


            authorities,


            createdAt:

                now,


            updatedAt:

                now

        };



        this.registry.set(

            agentId,

            record

        );



        return record;

    }



    get(

        agentId:

            string

    ):

        AgentAuthorityRecord | undefined {



        return this.registry.get(

            agentId

        );

    }



    hasCapability(

        agentId:

            string,


        capability:

            AgentCapability

    ):

        boolean {



        const record =

            this.registry.get(

                agentId

            );



        if (!record) {

            return false;

        }



        return record.capabilities.includes(

            capability

        );

    }



    hasAuthority(

        agentId:

            string,


        authority:

            AgentAuthority

    ):

        boolean {



        const record =

            this.registry.get(

                agentId

            );



        if (!record) {

            return false;

        }



        return record.authorities.includes(

            authority

        );

    }



    list():

        AgentAuthorityRecord[] {



        return Array.from(

            this.registry.values()

        );

    }

}
