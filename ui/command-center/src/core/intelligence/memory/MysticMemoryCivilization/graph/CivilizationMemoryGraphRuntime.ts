import {
MemoryGraphStore
} from "./MemoryGraphStore";


import {
MemoryGraphBuilder
} from "./MemoryGraphBuilder";


export class CivilizationMemoryGraphRuntime {


private store =
new MemoryGraphStore();



private builder =
new MemoryGraphBuilder();



ingest(
memory: Parameters<MemoryGraphBuilder["build"]>[0]
){


const node =
this.builder.build(
memory
);


this.store.addNode(
node
);


return node;

}



graph(){

return {

nodes:
this.store.getNodes(),

edges:
this.store.getEdges()

};

}


}
