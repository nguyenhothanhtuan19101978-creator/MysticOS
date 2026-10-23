import type {
  MysticArchitectureNode
} from "./MysticArchitectureNodeContract";


export class MysticArchitectureRegistry {


  private readonly nodes:
    MysticArchitectureNode[];


  constructor(
    nodes:
      MysticArchitectureNode[] = []
  ){
    this.nodes = nodes;
  }


  register(
    node:
      MysticArchitectureNode
  ){
    this.nodes.push(node);
  }


  find(
    id:string
  ){
    return this.nodes.find(
      node =>
        node.id === id
    );
  }


  list(){
    return [
      ...this.nodes
    ];
  }

}