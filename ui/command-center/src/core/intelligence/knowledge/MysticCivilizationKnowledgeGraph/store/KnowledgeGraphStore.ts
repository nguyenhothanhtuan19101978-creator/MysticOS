import type {
KnowledgeNode
} from "../nodes/KnowledgeNode";


import type {
KnowledgeRelation
} from "../relations/KnowledgeRelation";


export class KnowledgeGraphStore {


private nodes:
KnowledgeNode[]=[];


private relations:
KnowledgeRelation[]=[];



addNode(
node:KnowledgeNode
){

this.nodes.push(
node
);

}



addRelation(
relation:KnowledgeRelation
){

this.relations.push(
relation
);

}



queryNode(
id:string
){

return this.nodes.find(
node=>node.id===id
);

}



graph(){

return {

nodes:this.nodes,

relations:this.relations

};

}


}
