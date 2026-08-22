import { KnowledgeGraphStore } 
from "../graph/KnowledgeGraphStore";

export class KnowledgeGraphRuntime {

readonly graph =
new KnowledgeGraphStore();


initialize(){

this.graph.addNode({

id:"f4b99618",

type:"checkpoint",

label:
"MCK-REALITY-3D-VISUAL-016"

});

}

}
