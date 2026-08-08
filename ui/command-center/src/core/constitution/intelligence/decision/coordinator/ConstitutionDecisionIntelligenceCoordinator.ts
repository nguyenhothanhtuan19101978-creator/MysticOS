import {

    ConstitutionDecisionOptionEvaluationEngine

} from "../option/ConstitutionDecisionOptionEvaluationEngine";


import {

    ConstitutionDecisionRecommendationIntelligenceEngine

} from "../recommendation/ConstitutionDecisionRecommendationIntelligenceEngine";


import {

    ConstitutionDecisionGovernanceEvidenceBridge

} from "../governance/ConstitutionDecisionGovernanceEvidenceBridge";


import type {

    ConstitutionDecisionCoordinatorRequest,

    ConstitutionDecisionCoordinatorResult

} from "./ConstitutionDecisionCoordinatorContract";



export class ConstitutionDecisionIntelligenceCoordinator {



    private readonly evaluationEngine:

        ConstitutionDecisionOptionEvaluationEngine;



    private readonly recommendationEngine:

        ConstitutionDecisionRecommendationIntelligenceEngine;



    private readonly governanceBridge:

        ConstitutionDecisionGovernanceEvidenceBridge;





    constructor(){


        this.evaluationEngine =

            new ConstitutionDecisionOptionEvaluationEngine();



        this.recommendationEngine =

            new ConstitutionDecisionRecommendationIntelligenceEngine();



        this.governanceBridge =

            new ConstitutionDecisionGovernanceEvidenceBridge();

    }





    execute(

        request:

            ConstitutionDecisionCoordinatorRequest

    ):

        ConstitutionDecisionCoordinatorResult {



        const evaluations =

            request.options.map(

                option =>

                    this.evaluationEngine.evaluate({

                        optionId:

                            option.optionId,


                        description:

                            "Decision option",


                        expectedImpact:

                            "Governance impact evaluation",


                        confidence:

                            option.confidence,


                        createdAt:

                            Date.now()

                    })

            );





        const recommendation =

            this.recommendationEngine.recommend(

                evaluations

            );





        const evidence =

            this.governanceBridge.adapt(

                recommendation

            );





        return {


            entityId:

                request.entityId,


            recommendedOptionId:

                evidence.optionId,


            governanceEvidenceCreated:

                true,


            confidence:

                evidence.confidence,


            generatedAt:

                Date.now()

        };

    }

}