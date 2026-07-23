import type {
  WorldNode,
  WorldEdge
} from "./types";


export class WorldGraph {


  private nodes: WorldNode[] = [];

  private edges: WorldEdge[] = [];



  addNode(
    node: WorldNode
  ){

    this.nodes.push(node);

  }



  addEdge(
    edge: WorldEdge
  ){

    this.edges.push(edge);

  }



  getNode(
    id:string
  ){

    return this.nodes.find(
      node => node.id === id
    );

  }



  getNodes(){

    return this.nodes;

  }



  getEdges(){

    return this.edges;

  }


}



// Global Spatial World Instance

export const worldGraph =
  new WorldGraph();