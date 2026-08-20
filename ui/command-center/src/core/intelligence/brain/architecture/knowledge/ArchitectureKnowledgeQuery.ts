/**
 * MCK-BRAIN-ARCH-001.1
 *
 * Architecture Knowledge Query
 */


import type { ArchitectureKnowledgeNode } from "./ArchitectureKnowledgeNode";



export class ArchitectureKnowledgeQuery {



 findRiskyNodes(
  nodes:ArchitectureKnowledgeNode[]
 )
 {


  return nodes.filter(

   node =>

   (
    node.healthHistory.at(-1)
    ??
    100
   )
   <60

  );


 }





 mostChangedNodes(
  nodes:ArchitectureKnowledgeNode[]
 )
 {


  return nodes.sort(

   (
    a,
    b
   ) =>

   b.observationCount
   -
   a.observationCount

  );


 }


}