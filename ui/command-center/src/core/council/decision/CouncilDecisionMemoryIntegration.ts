import type {
  CouncilDecisionOutcome,
} from "./CouncilDecisionOutcomeContract";

import {
  CouncilDecisionOutcomeMemoryAdapter,
} from "./CouncilDecisionOutcomeMemoryAdapter";

import type {
  CouncilDecisionMemoryStore,
} from "../../bicanh/consultation/memory/CouncilDecisionMemoryStore";


export class CouncilDecisionMemoryIntegration {


  private readonly adapter:
    CouncilDecisionOutcomeMemoryAdapter;


  private readonly memory:
    CouncilDecisionMemoryStore;


  constructor(
    memory:
      CouncilDecisionMemoryStore,

    adapter:
      CouncilDecisionOutcomeMemoryAdapter =
        new CouncilDecisionOutcomeMemoryAdapter(),
  ) {

    this.memory =
      memory;

    this.adapter =
      adapter;

  }


  record(
    outcome:
      CouncilDecisionOutcome,
  ) {

    const record =
      this.adapter.adapt(
        outcome,
      );


    this.memory.save(
      record,
    );


    return record;

  }

}


export type CouncilDecisionMemoryIntegrationResult =
  ReturnType<
    CouncilDecisionMemoryIntegration["record"]
  >;
