/**
 * MCK-ARCHITECT-MEMORY-002
 *
 * Architecture Knowledge Graph Runtime
 */


import type {

 ArchitectureKnowledgeNode,

 ArchitectureKnowledgeRelation,

} from "./ArchitectureKnowledgeGraphContract";




export class ArchitectureKnowledgeGraph {



 private nodes:
   ArchitectureKnowledgeNode[] = [];



 private relations:
   ArchitectureKnowledgeRelation[] = [];





 addNode(

  node:
   ArchitectureKnowledgeNode,

 ) {


  this.nodes.push(node);


  return node;

 }




 connect(

  relation:
   ArchitectureKnowledgeRelation,

 ) {


  this.relations.push(
    relation,
  );


  return relation;

 }





 findNode(

  id:
   string,

 ) {


  return this.nodes.find(

    node =>
      node.id === id

  );

 }




 findRelations(

  nodeId:
   string,

 ) {


  return this.relations.filter(

    relation =>

      relation.from === nodeId

      ||

      relation.to === nodeId

  );

 }




 getSnapshot(){

  return {


    nodes:
      [...this.nodes],


    relations:
      [...this.relations],


  };


 }



}