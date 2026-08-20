/**
 * MCK-BRAIN-ARCH-001.1
 *
 * Architecture Knowledge Memory
 */


import {
 ArchitectureKnowledgeGraph
}
from "./ArchitectureKnowledgeGraph";


import type { ArchitectureKnowledgeNode } from "./ArchitectureKnowledgeNode";


import type { ArchitectureKnowledgeEdge } from "./ArchitectureKnowledgeEdge";



export class ArchitectureKnowledgeMemory {



 private graph =

 new ArchitectureKnowledgeGraph();





 rememberNode(
  node:ArchitectureKnowledgeNode
 )
 {


  this.graph.addNode(
   node
  );


 }





 rememberEdge(
  edge:ArchitectureKnowledgeEdge
 )
 {


  this.graph.addEdge(
   edge
  );


 }





 snapshot()
 {


  return {


   nodes:
   this.graph.getNodes(),


   edges:
   this.graph.getEdges()


  };


 }




}