import type {

    ConstitutionDecisionOptionEvaluation

} from "../option/ConstitutionDecisionOptionEvaluationContract";



import type {

    ConstitutionDecisionRecommendation

} from "./ConstitutionDecisionRecommendationContract";



export class ConstitutionDecisionRecommendationIntelligenceEngine {



    recommend(

        evaluations:

            ConstitutionDecisionOptionEvaluation[]

    ):

        ConstitutionDecisionRecommendation {



        const sorted =

            [...evaluations]

            .sort(

                (

                    a,

                    b

                ) =>

                    b.score - a.score

            );





        const selected =

            sorted[0];





        return {


            recommendedOptionId:

                selected.optionId,


            reasoning:

                `Highest evaluated option selected by evidence score ${selected.score}`,


            confidence:

                selected.confidence,


            evidenceCount:

                evaluations.length,


            createdAt:

                Date.now()

        };

    }

}