import type {

    ConstitutionDecisionOption

} from "./ConstitutionDecisionOptionContract";



import type {

    ConstitutionDecisionOptionEvaluation

} from "./ConstitutionDecisionOptionEvaluationContract";



export class ConstitutionDecisionOptionEvaluationEngine {



    evaluate(

        option:

            ConstitutionDecisionOption

    ):

        ConstitutionDecisionOptionEvaluation {



        const score =

            Math.min(

                1,

                option.confidence

            );





        return {


            optionId:

                option.optionId,


            score,


            confidence:

                option.confidence,


            assessment:

                `Option evaluated with confidence ${option.confidence}`,


            createdAt:

                Date.now()

        };

    }

}