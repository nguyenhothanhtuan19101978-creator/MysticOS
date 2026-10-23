import type {
  CouncilAuthorizedDecisionHandoff,
} from "../work/CouncilAuthorizedDecisionHandoffContract";

import {
  CouncilDecisionHandoffConsumer,
} from "../work/CouncilDecisionHandoffConsumer";

import {
  CouncilDecisionProducer,
} from "./CouncilDecisionProducer";

import {
  CouncilDecisionMemoryIntegration,
} from "./CouncilDecisionMemoryIntegration";

import {
  CouncilDecisionOutcomeMemoryAdapter,
} from "./CouncilDecisionOutcomeMemoryAdapter";

import type {
  CouncilDecisionOutcome,
} from "./CouncilDecisionOutcomeContract";

import {
  CouncilDecisionMemoryStore,
} from "../../bicanh/consultation/memory/CouncilDecisionMemoryStore";

import {
  CouncilKnowledgeGraphRuntime,
} from "../../bicanh/consultation/runtime/CouncilKnowledgeGraphRuntime";


export interface CouncilDecisionExecutionRequest {

  readonly handoff:
    CouncilAuthorizedDecisionHandoff;

  /**
   * Explicit answer produced by the Council.
   *
   * This value must come from the actual Council
   * decision boundary. It must not be inferred from
   * evidence, decisionReady, authorization, or reason.
   */
  readonly answer:
    string;
}


export interface CouncilDecisionExecutionResult {

  readonly outcome:
    CouncilDecisionOutcome;

  readonly memoryRecord:
    ReturnType<
      CouncilDecisionMemoryIntegration["record"]
    >;

}


export class CouncilDecisionExecution {

  private readonly consumer:
    CouncilDecisionHandoffConsumer;

  private readonly producer:
    CouncilDecisionProducer;

  private readonly memory:
    CouncilDecisionMemoryIntegration;

  private readonly graph:
    CouncilKnowledgeGraphRuntime;


  constructor(
    memoryStore:
      CouncilDecisionMemoryStore,

    graphRuntime:
      CouncilKnowledgeGraphRuntime,

    consumer:
      CouncilDecisionHandoffConsumer =
        new CouncilDecisionHandoffConsumer(),

    producer:
      CouncilDecisionProducer =
        new CouncilDecisionProducer(),

    memoryIntegration:
      CouncilDecisionMemoryIntegration =
        new CouncilDecisionMemoryIntegration(
          memoryStore,
          new CouncilDecisionOutcomeMemoryAdapter(),
        ),
  ) {

    this.consumer =
      consumer;

    this.producer =
      producer;

    this.memory =
      memoryIntegration;

    this.graph =
      graphRuntime;

  }


  execute(
    request:
      CouncilDecisionExecutionRequest,
  ):
    CouncilDecisionExecutionResult {

    if (!request) {
      throw new Error(
        "CouncilDecisionExecution requires request",
      );
    }

    if (!request.handoff) {
      throw new Error(
        "CouncilDecisionExecution requires handoff",
      );
    }

    /*
     * The handoff must be validated before the explicit
     * answer is inspected.
     *
     * This preserves the production boundary:
     *
     * HANDOFF
     *   ↓
     * AUTHORIZATION VALIDATION
     *   ↓
     * EXPLICIT COUNCIL ANSWER
     *   ↓
     * DECISION OUTCOME
     */
    const consumption =
      this.consumer.consume(
        request.handoff,
      );

    if (!request.answer?.trim()) {
      throw new Error(
        "CouncilDecisionExecution requires explicit Council answer",
      );
    }

    const answer =
      request.answer.trim();

    const outcome =
      this.producer.produce({
        handoff:
          consumption.handoff,

        answer,
      });

    const memoryRecord =
      this.memory.record(
        outcome,
      );

    /*
     * Memory and Knowledge Graph use the same
     * CouncilDecisionMemoryStore instance supplied
     * by production boot.
     */
    this.graph.refresh();

    return {
      outcome,

      memoryRecord,
    };

  }

}