export interface ConstitutionReasoningCoordinatorRequest {


    entityId:

        string;


    semanticMeaning:

        string;


    observations:

        string[];


    evidenceConfidence:

        number;


    createdAt:

        number;

}



export interface ConstitutionReasoningCoordinatorResult {


    entityId:

        string;


    insight:

        string;


    governanceEvidenceCreated:

        boolean;


    boundaryStatus:

        string;


    confidence:

        number;


    generatedAt:

        number;

}