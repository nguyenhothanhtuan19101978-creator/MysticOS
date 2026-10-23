import {
  FounderCouncilDecisionProjection,
} from "./FounderCouncilDecisionProjection";

import type {
  FounderCouncilDecisionContext,
} from "./FounderCouncilDecisionContext";

import type {
  CouncilDecisionMemoryRecord,
} from "../../bicanh/consultation/memory/CouncilDecisionMemoryContract";


export class FounderCouncilBridge {

  private readonly projection:
    FounderCouncilDecisionProjection;


  constructor(
    projection =
      new FounderCouncilDecisionProjection(),
  ) {
    this.projection =
      projection;
  }


  project(
    record:
      CouncilDecisionMemoryRecord,
  ):
    FounderCouncilDecisionContext {

    return this.projection.project(
      record,
    );

  }

}