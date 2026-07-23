import type {
 Entity
} from "./Entity";


import type {
 Relationship
} from "./Relationship";



class KnowledgeGraph {



 private entities:
 Entity[]=[];



 private relations:
 Relationship[]=[];



 addEntity(
  entity:Entity
 ){

  this.entities.push(
   entity
  );


  console.log(
   "🌐 Entity Added:",
   entity.name
  );

 }



 addRelationship(
  relation:Relationship
 ){

  this.relations.push(
   relation
  );


 }



 getEntities(){

  return this.entities;

 }



 getRelations(){

  return this.relations;

 }



}



export const knowledgeGraph =
 new KnowledgeGraph();