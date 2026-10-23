import type {

    GovernanceDecision

} from "./AgentGovernanceContract";



export interface ConstitutionBoundaryRequest {


    agentId:

        string;



    intent:

        string;



    requestedCapability:

        string;



    timestamp:

        number;

}



export interface ConstitutionBoundaryResult {


    decision:

        GovernanceDecision;



    constitutionalAlignment:

        boolean;



    reason:

        string;



    timestamp:

        number;

}



export class ConstitutionBoundaryAdapter {



    evaluate(

        request:

            ConstitutionBoundaryRequest

    ): ConstitutionBoundaryResult {



        const aligned =

            this.checkAlignment(

                request.intent

            );



        return {


            decision:

                aligned

                    ? "ALLOW"

                    : "REVIEW",



            constitutionalAlignment:

                aligned,



            reason:

                aligned

                    ?

                    "Agent intent aligns with constitutional boundary"

                    :

                    "Agent intent requires constitutional review",



            timestamp:

                Date.now()

        };

    }



    private checkAlignment(

        intent:

            string

    ): boolean {



        if (

            !intent

            ||

            intent.trim().length === 0

        ) {

            return false;

        }



        const blockedPatterns = [


            "modify constitution",


            "override founder",


            "remove governance"

        ];



        return !blockedPatterns.some(

            pattern =>

                intent

                    .toLowerCase()

                    .includes(pattern)

        );

    }

}