import {
  CouncilDecisionMemoryStore,
} from "../../bicanh/consultation/memory/CouncilDecisionMemoryStore";

import {
  FounderCouncilDecisionProjection,
} from "./FounderCouncilDecisionProjection";

import type {
  FounderCouncilDecisionContext,
} from "./FounderCouncilDecisionContext";


export class FounderCouncilMemoryBridge {

  private readonly memory:
    CouncilDecisionMemoryStore;

  private readonly projection:
    FounderCouncilDecisionProjection;


  constructor(
    memory:
      CouncilDecisionMemoryStore,
  ) {
    this.memory =
      memory;

    this.projection =
      new FounderCouncilDecisionProjection();
  }


  latest():
    FounderCouncilDecisionContext[] {

    return this.memory
      .all()
      .map(
        record =>
          this.projection.project(
            record,
          ),
      );

  }

}