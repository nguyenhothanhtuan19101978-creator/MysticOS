import type {

    CouncilBoundaryCheck,

    CouncilBoundaryAction

}
from "./CouncilBoundaryTypes";



import {

    governanceAuditRegistry

}
from "./GovernanceAuditRegistry";




class CouncilBoundaryGuard {



    check(

        actor:string,

        action:CouncilBoundaryAction

    ):CouncilBoundaryCheck {



        let decision:

        CouncilBoundaryCheck["decision"] =

            "ALLOW";



        if (

            action === "CHANGE_AUTHORITY"

            ||

            action === "CHANGE_MEMORY_RULE"

        ) {

            decision =

                "REVIEW_REQUIRED";

        }





        const result:CouncilBoundaryCheck = {


            actor,

            action,

            decision,


            reason:

                decision === "ALLOW"

                ?

                "Action within council boundary"

                :

                "Governance review required",


            timestamp:

                Date.now()


        };





        governanceAuditRegistry.record({


            id:

                crypto.randomUUID(),


            actor,


            action:

                "POLICY_DECISION",


            result:

                decision === "ALLOW",


            reason:

                result.reason,


            timestamp:

                result.timestamp


        });




        return result;


    }



}




export const councilBoundaryGuard =

    new CouncilBoundaryGuard();
