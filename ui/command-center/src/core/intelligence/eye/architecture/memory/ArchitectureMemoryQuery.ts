/**
 * MCK-EYE-004.1
 *
 * Architecture Memory Query
 */


import type { ArchitectureMemoryNode } from "./ArchitectureMemoryNode";



export class ArchitectureMemoryQuery {



 findUnhealthy(
  nodes:ArchitectureMemoryNode[]
 )
 {


  return nodes.filter(

   node =>
   node.healthScore < 60

  );


 }



 findFrequentlyChanged(
  nodes:ArchitectureMemoryNode[]
 )
 {


  return nodes.filter(

   node =>
   node.observations > 5

  );


 }



}