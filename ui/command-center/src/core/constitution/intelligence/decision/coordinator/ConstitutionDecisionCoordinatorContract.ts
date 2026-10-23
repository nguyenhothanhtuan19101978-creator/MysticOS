export interface ConstitutionDecisionCoordinatorRequest {


    entityId:

        string;


    reasoningInsight:

        string;


    options:

        {

            optionId:

                string;


            confidence:

                number;

        }[];


    createdAt:

        number;

}



export interface ConstitutionDecisionCoordinatorResult {


    entityId:

        string;


    recommendedOptionId:

        string;


    governanceEvidenceCreated:

        boolean;


    confidence:

        number;


    generatedAt:

        number;

}