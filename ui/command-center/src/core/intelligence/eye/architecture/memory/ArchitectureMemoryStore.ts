/**
 * MCK-EYE-004.1
 *
 * Architecture Memory Store
 */


import {
 ArchitectureMemoryGraph
}
from "./ArchitectureMemoryGraph";



export class ArchitectureMemoryStore {



 private graph =
 new ArchitectureMemoryGraph();




 saveNode(
  node:any
 )
 {


  this.graph.addNode(
   node
  );


 }



 saveEdge(
  edge:any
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