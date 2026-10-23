import type {

    AgentCapability,
    AgentAuthority,
    GovernanceDecision,
    AgentGovernanceContract

} from "./AgentGovernanceContract";



export class AgentGovernanceGate {



    evaluate(

        agentId:

            string,


        capability:

            AgentCapability,


        authority:

            AgentAuthority

    ): AgentGovernanceContract {



        const decision:

            GovernanceDecision =


            this.isAllowed(

                capability,

                authority

            )

                ? "ALLOW"

                : "REVIEW";



        return {


            agentId,


            capability,


            authority,


            decision,


            reason:


                decision === "ALLOW"

                    ?

                    "Agent action satisfies governance boundary"

                    :

                    "Agent action requires governance review",


            timestamp:

                Date.now()

        };

    }



    private isAllowed(

        capability:

            AgentCapability,


        authority:

            AgentAuthority

    ): boolean {



        if (

            capability === "EXECUTE"

            &&

            authority !== "EXECUTE_APPROVED"

        ) {

            return false;

        }



        if (

            capability === "OBSERVE"

            &&

            authority === "READ"

        ) {

            return true;

        }



        if (

            capability === "ANALYZE"

            &&

            authority === "READ"

        ) {

            return true;

        }



        if (

            capability === "PLAN"

            &&

            authority === "PROPOSE"

        ) {

            return true;

        }



        if (

            capability === "LEARN"

            &&

            authority === "READ"

        ) {

            return true;

        }



        if (

            capability === "EXECUTE"

            &&

            authority === "EXECUTE_APPROVED"

        ) {

            return true;

        }



        return false;

    }

}