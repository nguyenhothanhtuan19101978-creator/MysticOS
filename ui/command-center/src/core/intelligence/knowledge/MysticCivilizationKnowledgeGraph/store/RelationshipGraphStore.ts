import type {
KnowledgeRelationship
} from "../relations/RelationshipAnalyzer";


export class RelationshipGraphStore {


private relations:
KnowledgeRelationship[]=[];



add(
relation:KnowledgeRelationship
){

this.relations.push(
relation
);

}



find(
entity:string
){

return this.relations.filter(
relation=>
relation.from===entity ||
relation.to===entity
);

}



all(){

return this.relations;

}


}
