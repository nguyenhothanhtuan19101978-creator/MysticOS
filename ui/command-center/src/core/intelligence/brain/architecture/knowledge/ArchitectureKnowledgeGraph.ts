/**
 * MCK-BRAIN-ARCH-001.1
 *
 * Architecture Knowledge Graph
 */


import type { ArchitectureKnowledgeNode } from "./ArchitectureKnowledgeNode";


import type { ArchitectureKnowledgeEdge } from "./ArchitectureKnowledgeEdge";



export class ArchitectureKnowledgeGraph {



 private nodes:
 ArchitectureKnowledgeNode[]=[];



 private edges:
 ArchitectureKnowledgeEdge[]=[];




 addNode(
  node:ArchitectureKnowledgeNode
 )
 {


  const exists =

  this.nodes.some(

   item =>
   item.id===node.id

  );



  if(!exists){

   this.nodes.push(
    node
   );

  }


 }





 addEdge(
  edge:ArchitectureKnowledgeEdge
 )
 {


  this.edges.push(
   edge
  );


 }





 nodesOfType(
  type:
  ArchitectureKnowledgeNode["type"]
 )
 {


  return this.nodes.filter(

   node =>
   node.type===type

  );


 }





 getNodes()
 {


  return this.nodes;


 }





 getEdges()
 {


  return this.edges;


 }



}