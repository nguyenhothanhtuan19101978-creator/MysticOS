export type KnowledgeRelationshipType =

    | "DEPENDS_ON"

    | "SUPPORTS"

    | "DERIVED_FROM"

    | "CONTRADICTS"

    | "ASSOCIATED_WITH";



export interface ConstitutionKnowledgeRelationship {


    relationshipId:

        string;


    sourceEntityId:

        string;


    targetEntityId:

        string;


    type:

        KnowledgeRelationshipType;


    confidence:

        number;


    createdAt:

        number;

}