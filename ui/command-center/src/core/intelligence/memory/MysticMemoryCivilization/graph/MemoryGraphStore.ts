import type {
MemoryGraphNode
} from "./MemoryGraphNode";


import type {
MemoryGraphEdge
} from "./MemoryGraphEdge";


export class MemoryGraphStore {


private nodes:
MemoryGraphNode[]=[];


private edges:
MemoryGraphEdge[]=[];



addNode(
node:MemoryGraphNode
){

this.nodes.push(node);

}



addEdge(
edge:MemoryGraphEdge
){

this.edges.push(edge);

}



getNodes(){

return this.nodes;

}



getEdges(){

return this.edges;

}


}
