export interface ConstitutionKnowledgeQueryRequest {


    entityId:

        string;


    depth:

        number;

}



export interface ConstitutionKnowledgeContextResult {


    entityId:

        string;


    relatedEntities:

        string[];


    relationshipCount:

        number;


    generatedAt:

        number;

}