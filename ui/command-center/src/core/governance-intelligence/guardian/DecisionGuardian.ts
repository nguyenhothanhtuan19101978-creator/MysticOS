import type {

    ArchitectureDecision

}

from "../decision-memory/ArchitectureDecision";



import {

    constitutionEnforcementEngine

}

from "../constitution/ConstitutionEnforcementEngine";



import type {

    GuardianAssessment

}

from "./GuardianAssessment";





export class DecisionGuardian {



    evaluate(

        decision:ArchitectureDecision

    ):

    GuardianAssessment {



        const compliance =

            constitutionEnforcementEngine

                .evaluate(

                    decision

                );





        let status:

            GuardianAssessment["status"];





        if(

            compliance.level === "VIOLATION"

        ){

            status =

                "BLOCKED";

        }

        else if(

            compliance.score < 0.8

        ){

            status =

                "REVIEW";

        }

        else {


            status =

                "APPROVED";

        }





        return {


            decisionId:

                decision.id,



            status,



            confidence:

                compliance.score,



            findings:

                compliance.reasons,



            timestamp:

                Date.now()



        };



    }



}





export const decisionGuardian =

    new DecisionGuardian();

