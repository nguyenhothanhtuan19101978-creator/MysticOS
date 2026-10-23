import type {

    AgentDelegationContract

} from "./AgentDelegationContract";



export class AgentDelegationEngine {



    private readonly delegations:

        AgentDelegationContract[] = [];



    delegate(

        sourceAgentId:

            string,


        targetAgentId:

            string,


        objective:

            string,


        requiredCapability:

            string

    ): AgentDelegationContract {



        const delegation:

            AgentDelegationContract = {


            delegationId:

                crypto.randomUUID(),



            sourceAgentId,



            targetAgentId,



            objective,



            requiredCapability,



            status:

                "REQUESTED",



            createdAt:

                Date.now()

        };



        this.delegations.push(

            delegation

        );



        return delegation;

    }



    accept(

        delegationId:

            string

    ):

        AgentDelegationContract | undefined {



        const delegation =

            this.find(

                delegationId

            );



        if (!delegation) {

            return undefined;

        }



        delegation.status =

            "ACCEPTED";



        return delegation;

    }



    complete(

        delegationId:

            string

    ):

        AgentDelegationContract | undefined {



        const delegation =

            this.find(

                delegationId

            );



        if (!delegation) {

            return undefined;

        }



        delegation.status =

            "COMPLETED";



        delegation.completedAt =

            Date.now();



        return delegation;

    }



    getHistory():

        AgentDelegationContract[] {



        return [

            ...this.delegations

        ];

    }



    private find(

        id:

            string

    ) {



        return this.delegations.find(

            item =>

                item.delegationId === id

        );

    }

}