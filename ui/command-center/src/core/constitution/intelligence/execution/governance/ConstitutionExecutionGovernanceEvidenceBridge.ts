import type {

    ConstitutionExecutionGovernanceBoundary

} from "../boundary/ConstitutionExecutionGovernanceBoundaryContract";


import type {

    ConstitutionExecutionGovernanceEvidence

} from "./ConstitutionExecutionGovernanceEvidenceContract";



export class ConstitutionExecutionGovernanceEvidenceBridge {



    adapt(

        boundary:

            ConstitutionExecutionGovernanceBoundary

    ):

        ConstitutionExecutionGovernanceEvidence {



        let level:

            "INFORMATIONAL"

            | "REVIEW"

            | "IMPORTANT";





        if(

            boundary.state === "ALLOWED_FOR_REVIEW"

            &&

            boundary.confidence >= 0.8

        ){

            level =

                "IMPORTANT";

        }

        else if(

            boundary.state === "GOVERNANCE_REQUIRED"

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

                `EXEC-GOV-${Date.now()}`,


            entityId:

                boundary.entityId,


            planId:

                boundary.planId,


            boundaryState:

                boundary.state,


            level,


            confidence:

                boundary.confidence,


            summary:

                boundary.reasons.join(

                    "; "

                ),


            createdAt:

                Date.now()

        };

    }

}