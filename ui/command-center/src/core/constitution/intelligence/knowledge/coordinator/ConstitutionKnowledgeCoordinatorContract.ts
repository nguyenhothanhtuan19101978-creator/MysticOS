export interface ConstitutionKnowledgeCoordinatorRequest {


    constitutionId:

        string;


    entityId:

        string;


    timestamp:

        number;

}



export interface ConstitutionKnowledgeCoordinatorResult {


    constitutionId:

        string;


    entityId:

        string;


    relationshipCount:

        number;


    governanceEvidenceCreated:

        boolean;


    generatedAt:

        number;

}