export type KnowledgeEntityType =

    | "RULE"

    | "POLICY"

    | "EVIDENCE"

    | "SIGNAL"

    | "CAPABILITY";



export interface ConstitutionKnowledgeEntity {


    entityId:

        string;


    type:

        KnowledgeEntityType;


    name:

        string;


    description:

        string;


    confidence:

        number;


    createdAt:

        number;

}