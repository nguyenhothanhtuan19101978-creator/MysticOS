/**
 * MCK-ARCHITECT-MEMORY-002
 *
 * Architecture Knowledge Graph Contract
 */


export type ArchitectureNodeType =

  | "MODULE"

  | "CONTRACT"

  | "DECISION"

  | "AUTOMATION";




export interface ArchitectureKnowledgeNode {


  id:
    string;


  type:
    ArchitectureNodeType;


  name:
    string;


  description:
    string;


  createdAt:
    string;


}



export type ArchitectureRelationType =

  | "DEPENDS_ON"

  | "PROTECTS"

  | "INFLUENCES"

  | "AUTOMATES";




export interface ArchitectureKnowledgeRelation {


  from:
    string;


  to:
    string;


  relation:
    ArchitectureRelationType;


}