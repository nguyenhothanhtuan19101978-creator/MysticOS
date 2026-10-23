/**
 * MCK-ARCHITECT-MEMORY-002
 *
 * Architect Knowledge Query
 */


import type {

 ArchitectureKnowledgeRelation,

} from "./ArchitectureKnowledgeGraphContract";




export function findImpactScope(

 nodeId:
  string,


 relations:
  ArchitectureKnowledgeRelation[],

){


 return relations.filter(

  relation =>

   relation.from === nodeId

   ||

   relation.to === nodeId

 );


}