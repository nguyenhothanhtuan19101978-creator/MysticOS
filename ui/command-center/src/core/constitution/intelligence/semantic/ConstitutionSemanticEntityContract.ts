export type SemanticEntityRole =

    | "FOUNDATION"

    | "GOVERNANCE"

    | "EVIDENCE"

    | "INTELLIGENCE"

    | "CAPABILITY";



export interface ConstitutionSemanticEntity {


    entityId:

        string;


    meaning:

        string;


    purpose:

        string;


    role:

        SemanticEntityRole;


    confidence:

        number;


    createdAt:

        number;

}