/**
 *
 * MCK-TEMPLE-REALITY-009.1
 *
 * Collaboration Knowledge Graph
 *
 */


import {

 KnowledgeNode

}

from "./KnowledgeNode";


import {

 KnowledgeRelation

}

from "./KnowledgeRelation";







export class CollaborationKnowledgeGraph {



private nodes:

 Map<string,KnowledgeNode>

 = new Map();



private relations:

 KnowledgeRelation[]

 = [];







addNode(

 node:KnowledgeNode

){


 this.nodes.set(

    node.id,

    node

 );


}







connect(

 relation:

 KnowledgeRelation

){


 this.relations.push(

    relation

 );


}







findNode(

 id:string

){


 return this.nodes.get(

    id

 );


}







getRelations(){


 return this.relations;


}







snapshot(){


 return {


   nodes:

    Array.from(

      this.nodes.values()

    ),



   relations:

    this.relations,



   generatedAt:

    new Date()

    .toISOString()


 };


}





}