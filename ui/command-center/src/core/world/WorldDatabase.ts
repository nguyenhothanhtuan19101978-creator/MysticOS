import type { WorldNode } from "./model/WorldNode";
import type { WorldRelation } from "./model/WorldRelation";

export class WorldDatabase {
  private nodes = new Map<string, WorldNode>();
  private relations: WorldRelation[] = [];

  addNode(node: WorldNode): void {
    this.nodes.set(node.id, node);
  }

  addRelation(relation: WorldRelation): void {
    this.relations.push(relation);
  }

  findNode(id: string): WorldNode | undefined {
    return this.nodes.get(id);
  }

  findRelated(id: string): WorldRelation[] {
    return this.relations.filter(
      r => r.from === id || r.to === id
    );
  }

  snapshot() {
    return {
      nodes: [...this.nodes.values()],
      relations: this.relations
    };
  }
}