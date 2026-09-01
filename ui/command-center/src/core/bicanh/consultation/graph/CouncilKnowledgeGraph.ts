
import type {
  CouncilKnowledgeNode,
  CouncilKnowledgeRelation,
  CouncilKnowledgeGraphSnapshot,
} from "./CouncilKnowledgeGraphContract";

export class CouncilKnowledgeGraph {
  private readonly nodeStore =
    new Map<string, CouncilKnowledgeNode>();

  private readonly relationStore:
    CouncilKnowledgeRelation[] = [];

  addNode(
    node: CouncilKnowledgeNode,
  ): void {
    this.nodeStore.set(
      node.id,
      node,
    );
  }

  addRelation(
    relation: CouncilKnowledgeRelation,
  ): void {
    this.relationStore.push(
      relation,
    );
  }

  nodes(): CouncilKnowledgeNode[] {
    return [
      ...this.nodeStore.values(),
    ];
  }

  relations(): CouncilKnowledgeRelation[] {
    return [
      ...this.relationStore,
    ];
  }

  findNodes(
    query: string,
  ): CouncilKnowledgeNode[] {
    const normalized =
      query.toLowerCase();

    return this.nodes().filter(
      (node) =>
        `${node.id} ${node.label}`
          .toLowerCase()
          .includes(normalized),
    );
  }

  relationsFor(
    nodeId: string,
  ): CouncilKnowledgeRelation[] {
    return this.relationStore.filter(
      (relation) =>
        relation.from === nodeId ||
        relation.to === nodeId,
    );
  }

  snapshot():
    CouncilKnowledgeGraphSnapshot {
    return {
      nodes: this.nodes(),
      relations: this.relations(),
      generatedAt:
        new Date().toISOString(),
    };
  }
}

