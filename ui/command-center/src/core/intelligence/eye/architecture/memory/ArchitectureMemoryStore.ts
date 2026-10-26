/**
 * MCK-EYE-004.1
 *
 * Architecture Memory Store
 */


import { ArchitectureMemoryGraph } from "./ArchitectureMemoryGraph";
import type { ArchitectureMemoryNode } from "./ArchitectureMemoryNode";
import type { ArchitectureMemoryEdge } from "./ArchitectureMemoryEdge";



export class ArchitectureMemoryStore {



 private graph =
 new ArchitectureMemoryGraph();




 saveNode(
  node:ArchitectureMemoryNode
 )
 {


  this.graph.addNode(
   node
  );


 }



 saveEdge(
  edge:ArchitectureMemoryEdge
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
