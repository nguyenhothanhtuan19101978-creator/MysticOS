import type {

    ConstitutionPlanValidation

} from "../validation/ConstitutionPlanValidationContract";


import type {

    ConstitutionPlanningGovernanceEvidence

} from "./ConstitutionPlanningGovernanceEvidenceContract";



export class ConstitutionPlanningGovernanceEvidenceBridge {



    adapt(

        validation:

            ConstitutionPlanValidation

    ):

        ConstitutionPlanningGovernanceEvidence {



        let level:

            "INFORMATIONAL"

            | "REVIEW"

            | "IMPORTANT";





        if(

            validation.status === "VALID"

            &&

            validation.confidence >= 0.8

        ){

            level =

                "IMPORTANT";

        }

        else if(

            validation.status === "REVIEW_REQUIRED"

        ){

            level =

                "REVIEW";

        }

        else {

            level =

                "INFORMATIONAL";

        }





        return {


            evidenceId:

                `PLAN-GOV-${Date.now()}`,


            planId:

                validation.planId,


            level,


            validationStatus:

                validation.status,


            confidence:

                validation.confidence,


            summary:

                validation.reasons.join(

                    "; "

                ),


            createdAt:

                Date.now()

        };

    }

}