import { CouncilDecisionMemoryStore } from "../../bicanh/consultation/memory/CouncilDecisionMemoryStore";

import { FounderCouncilDecisionProjection } from "./FounderCouncilDecisionProjection";

import { FounderCouncilBridge } from "./FounderCouncilBridge";

import type { FounderCouncilDecisionContext } from "./FounderCouncilDecisionContext";

export class FounderCouncilRuntime {

  private started = false;

  private readonly bridge: FounderCouncilBridge;


  private readonly store:
  CouncilDecisionMemoryStore;


constructor(
  store:
    CouncilDecisionMemoryStore =
      new CouncilDecisionMemoryStore(),
) {
  this.store =
    store;
    this.bridge = new FounderCouncilBridge(
      new FounderCouncilDecisionProjection(),
    );
  }


  start(): CouncilDecisionMemoryStore {

    this.started = true;

    return this.store;

  }


  current(): CouncilDecisionMemoryStore {

    return this.store;

  }


  isStarted(): boolean {

    return this.started;

  }


  decisionContext(
    question: string,
  ): FounderCouncilDecisionContext[] {

    return this.store
      .findByQuestion(question)
      .map(record =>
        this.bridge.project(record),
      );

  }

}