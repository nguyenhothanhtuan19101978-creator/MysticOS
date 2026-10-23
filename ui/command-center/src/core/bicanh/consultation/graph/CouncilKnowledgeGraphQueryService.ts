import type {
  CouncilKnowledgeGraphQuery,
} from "./CouncilKnowledgeGraphContract";

import {
  CouncilKnowledgeGraph,
} from "./CouncilKnowledgeGraph";


export interface CouncilKnowledgeGraphQueryResult {
  readonly found: boolean;

  readonly nodes: readonly ReturnType<
    CouncilKnowledgeGraph["findNodes"]
  >[number][];

  readonly relations: readonly ReturnType<
    CouncilKnowledgeGraph["relationsFor"]
  >[number][];

  readonly queriedAt: string;
}


export class CouncilKnowledgeGraphQueryService {

  private graph:
    CouncilKnowledgeGraph;


  constructor(
    graph:
      CouncilKnowledgeGraph,
  ) {

    this.graph =
      graph;

  }


  updateGraph(
    graph:
      CouncilKnowledgeGraph,
  ): void {

    this.graph =
      graph;

  }


  query(
    request:
      CouncilKnowledgeGraphQuery,
  ):
    CouncilKnowledgeGraphQueryResult {

    const nodes =
      this.graph.findNodes(
        request.query,
      );


    const relationMap =
      new Map<
        string,
        ReturnType<
          CouncilKnowledgeGraph["relationsFor"]
        >[number]
      >();


    for (
      const node of nodes
    ) {

      for (
        const relation of
        this.graph.relationsFor(
          node.id,
        )
      ) {

        const key =
          `${relation.from}:${relation.to}:${relation.kind}`;


        relationMap.set(
          key,
          relation,
        );

      }

    }


    return {

      found:
        nodes.length > 0,

      nodes,

      relations:
        [
          ...relationMap.values(),
        ],

      queriedAt:
        new Date().toISOString(),

    };

  }

}