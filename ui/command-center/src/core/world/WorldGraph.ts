import type {
  WorldNode
} from "./WorldNode";


import type {
  WorldEdge
} from "./WorldEdge";



export class WorldGraph {


  private nodes: WorldNode[] = [];


  private edges: WorldEdge[] = [];



  /**
   * Add a new spatial node
   */
  addNode(
    node: WorldNode
  ){

    this.nodes.push(
      node
    );

  }



  /**
   * Add connection edge
   */
  addEdge(
    edge: WorldEdge
  ){

    this.edges.push(
      edge
    );

  }



  /**
   * Find node by id
   */
  getNode(
    id:string
  ){

    return this.nodes.find(

      node =>
      node.id === id

    );

  }



  /**
   * Return all nodes
   */
  getNodes(){

    return this.nodes;

  }



  /**
   * Return all edges
   */
  getEdges(){

    return this.edges;

  }



  /**
   * Check if node exists
   */
  hasNode(
    id:string
  ){

    return this.nodes.some(

      node =>
      node.id === id

    );

  }



  /**
   * Find connected nodes through portals
   */
  getConnectedNodes(
    nodeId:string
  ){

    const node =
      this.getNode(nodeId);



    if(!node){

      return [];

    }



    return node.portals
      .map(

        portal =>
        this.getNode(
          portal.target
        )

      )
      .filter(
        Boolean
      );

  }



  /**
   * Remove node
   */
  removeNode(
    id:string
  ){

    this.nodes =
      this.nodes.filter(

        node =>
        node.id !== id

      );

  }



  /**
   * Clear world
   */
  clear(){

    this.nodes = [];

    this.edges = [];

  }


}



/**
 * Global MysticOS World Graph
 */
export const worldGraph =
  new WorldGraph();