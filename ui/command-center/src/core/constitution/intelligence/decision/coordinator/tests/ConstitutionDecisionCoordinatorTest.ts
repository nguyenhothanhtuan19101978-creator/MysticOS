import {

    ConstitutionDecisionIntelligenceCoordinator

} from "../ConstitutionDecisionIntelligenceCoordinator";



export class ConstitutionDecisionCoordinatorTest {



    run(){


        const coordinator =

            new ConstitutionDecisionIntelligenceCoordinator();





        const result =

            coordinator.execute({

                entityId:

                    "RULE-001",


                reasoningInsight:

                    "Governance improvement required",


                options:

                    [

                        {

                            optionId:

                                "OPTION-A",


                            confidence:

                                0.9

                        },

                        {

                            optionId:

                                "OPTION-B",


                            confidence:

                                0.6

                        }

                    ],


                createdAt:

                    Date.now()

            });





        return {


            success:

                result.governanceEvidenceCreated,


            option:

                result.recommendedOptionId

        };

    }

}