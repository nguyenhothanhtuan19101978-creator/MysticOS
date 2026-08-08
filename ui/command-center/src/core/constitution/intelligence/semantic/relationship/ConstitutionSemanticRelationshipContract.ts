export type SemanticRelationshipMeaning =

    | "FOUNDATION_SUPPORT"

    | "GOVERNANCE_DEPENDENCY"

    | "EVIDENCE_DERIVATION"

    | "CAPABILITY_ASSOCIATION";



export interface ConstitutionSemanticRelationship {


    relationshipId:

        string;


    sourceEntityId:

        string;


    targetEntityId:

        string;


    meaning:

        SemanticRelationshipMeaning;


    explanation:

        string;


    confidence:

        number;


    createdAt:

        number;

}