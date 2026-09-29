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
    CouncilKnowledgeGraph | null =
    null;


  private readonly builder =
    new CouncilKnowledgeGraphBuilder();


  private bridge:
    CouncilKnowledgeGraphLiveBridge | null =
    null;


  private readonly memory:
    CouncilDecisionMemoryStore;


  private started =
    false;


  constructor(
    memory:
      CouncilDecisionMemoryStore,
  ) {

    this.memory =
      memory;

  }


  start():
    CouncilKnowledgeGraph {

    if (
      this.started &&
      this.graph !== null
    ) {

      return this.graph;

    }


    this.graph =
      this.buildGraph();


    this.bridge =
      new CouncilKnowledgeGraphLiveBridge(
        this.graph,
      );


    this.bridge.register();


    this.started =
      true;


    return this.graph;

  }


  refresh():
    CouncilKnowledgeGraph {

    this.graph =
      this.buildGraph();


    /*
     * Refresh only rebuilds projection.
     *
     * The query boundary is already registered
     * during start().
     *
     * Avoid duplicate query registration.
     */
    if (
      this.bridge === null
    ) {

      this.bridge =
        new CouncilKnowledgeGraphLiveBridge(
          this.graph,
        );


      this.bridge.register();

    }


    this.started =
      true;


    return this.graph;

  }


  current():
    CouncilKnowledgeGraph | null {

    return this.graph;

  }


  isStarted():
    boolean {

    return this.started;

  }


  private buildGraph():
    CouncilKnowledgeGraph {

    return this.builder.build(
      this.memory.all(),
    );

  }

}