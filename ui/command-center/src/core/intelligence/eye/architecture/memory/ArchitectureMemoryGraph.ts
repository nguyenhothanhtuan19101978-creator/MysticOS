/**
 * MCK-EYE-004.1
 *
 * Architecture Memory Graph
 */


import type { ArchitectureMemoryNode } from "./ArchitectureMemoryNode";


import type { ArchitectureMemoryEdge } from "./ArchitectureMemoryEdge";



export class ArchitectureMemoryGraph {



 private nodes:
 ArchitectureMemoryNode[]=[];



 private edges:
 ArchitectureMemoryEdge[]=[];




 addNode(
  node:ArchitectureMemoryNode
 )
 {


  this.nodes.push(
   node
  );


 }



 addEdge(
  edge:ArchitectureMemoryEdge
 )
 {


  this.edges.push(
   edge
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