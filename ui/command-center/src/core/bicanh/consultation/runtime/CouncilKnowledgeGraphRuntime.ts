import {
  CouncilDecisionMemoryStore,
} from "../memory/CouncilDecisionMemoryStore";

import {
  CouncilKnowledgeGraphBuilder,
} from "../graph/CouncilKnowledgeGraphBuilder";

import {
  CouncilKnowledgeGraphLiveBridge,
} from "../bridge/CouncilKnowledgeGraphLiveBridge";

import {
  CouncilKnowledgeGraph,
} from "../graph/CouncilKnowledgeGraph";

export class CouncilKnowledgeGraphRuntime {
  private graph:
    CouncilKnowledgeGraph | null = null;

  private readonly builder =
    new CouncilKnowledgeGraphBuilder();

  private bridge:
    CouncilKnowledgeGraphLiveBridge | null =
      null;

  private readonly memory:
    CouncilDecisionMemoryStore;

  constructor(
    memory: CouncilDecisionMemoryStore,
  ) {
    this.memory = memory;
  }

  start(): CouncilKnowledgeGraph {
    this.graph =
      this.buildGraph();

    this.bridge =
      new CouncilKnowledgeGraphLiveBridge(
        this.graph,
      );

    this.bridge.register();

    return this.graph;
  }

  refresh(): CouncilKnowledgeGraph {
    this.graph =
      this.buildGraph();

    this.bridge =
      new CouncilKnowledgeGraphLiveBridge(
        this.graph,
      );

    this.bridge.register();

    return this.graph;
  }

  current():
    CouncilKnowledgeGraph | null {
    return this.graph;
  }

  private buildGraph():
    CouncilKnowledgeGraph {
    return this.builder.build(
      this.memory.all(),
    );
  }
}