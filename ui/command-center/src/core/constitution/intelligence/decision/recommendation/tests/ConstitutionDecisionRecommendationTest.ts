import {

    ConstitutionDecisionRecommendationIntelligenceEngine

} from "../ConstitutionDecisionRecommendationIntelligenceEngine";



export class ConstitutionDecisionRecommendationTest {



    run(){


        const engine =

            new ConstitutionDecisionRecommendationIntelligenceEngine();





        const result =

            engine.recommend([

                {

                    optionId:

                        "OPTION-A",


                    score:

                        0.9,


                    confidence:

                        0.9,


                    assessment:

                        "High confidence",


                    createdAt:

                        Date.now()

                },

                {

                    optionId:

                        "OPTION-B",


                    score:

                        0.6,


                    confidence:

                        0.6,


                    assessment:

                        "Medium confidence",


                    createdAt:

                        Date.now()

                }

            ]);





        return {


            success:

                result.recommendedOptionId === "OPTION-A",


            confidence:

                result.confidence

        };

    }

}