/**
 * Knowledge Graph Relation
 *
 */


export type KnowledgeRelationType =


    | "CREATED"

    | "OBSERVED"

    | "SHARED"

    | "LEARNED"

    | "GENERATED";





export interface KnowledgeRelation {


    id:string;


    from:string;


    to:string;


    type:

      KnowledgeRelationType;



    createdAt:string;


}