import {
KnowledgeGraphStore
} from "../store/KnowledgeGraphStore";


export class CivilizationKnowledgeRuntime {


private store =
new KnowledgeGraphStore();



registerEntity(
entity:any
){


const node={

id:
entity.id,

type:
entity.type ?? "entity",

domain:
entity.domain ?? "civilization",

name:
entity.name

};


this.store.addNode(
node
);


return node;

}



knowledge(){

return this.store.graph();

}


}
