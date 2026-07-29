import type {

    ArchitectureDecision

}

from "../decision-memory/ArchitectureDecision";



import {

    constitutionValidator

}

from "./ConstitutionValidator";



import type {

    GovernanceCompliance

}

from "./GovernanceCompliance";





export class ConstitutionEnforcementEngine {



    evaluate(

        decision:ArchitectureDecision

    ):

    GovernanceCompliance {



        const validation =

            constitutionValidator

                .validate(

                    decision

                );





        let level:

            GovernanceCompliance["level"];





        let score:number;





        if(validation.valid){


            level =

                "COMPLIANT";


            score =

                1;



        }

        else {


            level =

                "VIOLATION";


            score =

                0;



        }





        return {


            decisionId:

                decision.id,



            level,



            score,



            reasons:

                validation.violations,



            timestamp:

                Date.now()



        };


    }



}





export const constitutionEnforcementEngine =

    new ConstitutionEnforcementEngine();

