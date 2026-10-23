import type {

    ConstitutionReasoningBoundaryResult

} from "../boundary/ConstitutionReasoningBoundaryContract";



import type {

    ConstitutionReasoningGovernanceEvidence

} from "./ConstitutionReasoningGovernanceEvidenceContract";



export class ConstitutionReasoningGovernanceEvidenceBridge {



    adapt(

        boundary:

            ConstitutionReasoningBoundaryResult

    ):

        ConstitutionReasoningGovernanceEvidence {



        let level:

            "INFORMATIONAL"

            | "REVIEW"

            | "IMPORTANT";





        switch(

            boundary.status

        ){


            case "ALLOWED":

                level =

                    "IMPORTANT";

                break;



            case "REVIEW_REQUIRED":

                level =

                    "REVIEW";

                break;



            default:

                level =

                    "INFORMATIONAL";

        }





        return {


            evidenceId:

                `REASONING-GOV-${Date.now()}`,


            entityId:

                boundary.entityId,


            level,


            boundaryStatus:

                boundary.status,


            confidence:

                boundary.confidence,


            summary:

                boundary.reason,


            createdAt:

                Date.now()

        };

    }

}