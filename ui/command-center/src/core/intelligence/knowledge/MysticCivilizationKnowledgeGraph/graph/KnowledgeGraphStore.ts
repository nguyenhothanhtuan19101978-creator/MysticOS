import type { KnowledgeNode } from "../contracts/KnowledgeNodeContract";
import type { KnowledgeEdge } from "../contracts/KnowledgeEdgeContract";

export class KnowledgeGraphStore {

private nodes:KnowledgeNode[]=[];
private edges:KnowledgeEdge[]=[];


addNode(node:KnowledgeNode){
 this.nodes.push(node);
}


addEdge(edge:KnowledgeEdge){
 this.edges.push(edge);
}


snapshot(){
 return {
  nodes:this.nodes,
  edges:this.edges
 };
}

}
