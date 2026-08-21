/**
 * MCK-TEMPLE-REALITY-009.1
 *
 * Knowledge Graph Node
 *
 */


export type KnowledgeNodeType =

    | "MEMBER"

    | "ARTIFACT"

    | "MEMORY"

    | "ACTIVITY"

    | "SIGNAL";




export interface KnowledgeNode {


    id:string;


    type:

      KnowledgeNodeType;



    label:string;



    metadata:

      Record<string,unknown>;



    createdAt:string;


}