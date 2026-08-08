export interface ConstitutionSemanticCoordinatorRequest {


    constitutionId:

        string;


    entityId:

        string;


    relationshipType:

        string;


    timestamp:

        number;

}



export interface ConstitutionSemanticCoordinatorResult {


    constitutionId:

        string;


    entityId:

        string;


    semanticMeaning:

        string;


    governanceEvidenceCreated:

        boolean;


    confidence:

        number;


    generatedAt:

        number;

}