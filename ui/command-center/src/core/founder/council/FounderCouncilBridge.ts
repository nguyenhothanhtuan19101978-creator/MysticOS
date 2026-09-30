import { FounderCouncilDecisionProjection } from "./FounderCouncilDecisionProjection";

import type { FounderCouncilDecisionContext } from "./FounderCouncilDecisionContext";

import type { CouncilDecisionMemoryRecord } from "../../bicanh/consultation/memory/CouncilDecisionMemoryContract";


export class FounderCouncilBridge {


  constructor(
    private readonly projection =
      new FounderCouncilDecisionProjection(),
  ) {}



  project(
    record: CouncilDecisionMemoryRecord,
  ): FounderCouncilDecisionContext {

    return this.projection.project(record);

  }

}