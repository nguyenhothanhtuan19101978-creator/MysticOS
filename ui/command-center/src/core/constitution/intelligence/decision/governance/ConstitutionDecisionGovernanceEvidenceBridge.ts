import type {

    ConstitutionDecisionRecommendation

} from "../recommendation/ConstitutionDecisionRecommendationContract";



import type {

    ConstitutionDecisionGovernanceEvidence

} from "./ConstitutionDecisionGovernanceEvidenceContract";



export class ConstitutionDecisionGovernanceEvidenceBridge {



    adapt(

        recommendation:

            ConstitutionDecisionRecommendation

    ):

        ConstitutionDecisionGovernanceEvidence {



        let level:

            "INFORMATIONAL"

            | "REVIEW"

            | "IMPORTANT";





        if(

            recommendation.confidence >= 0.8

        ){

            level =

                "IMPORTANT";

        }

        else if(

            recommendation.confidence >= 0.5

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

                `DECISION-GOV-${Date.now()}`,


            optionId:

                recommendation.recommendedOptionId,


            level,


            confidence:

                recommendation.confidence,


            summary:

                recommendation.reasoning,


            createdAt:

                Date.now()

        };

    }

}