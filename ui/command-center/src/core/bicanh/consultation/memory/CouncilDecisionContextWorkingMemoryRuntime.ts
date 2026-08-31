import type {
  CouncilBicanhEvidenceDecisionContext,
} from "../evidence/CouncilBicanhEvidenceDecisionContextContract";


import type {
  CouncilDecisionContextWorkingMemoryEntry,
} from "./CouncilDecisionContextWorkingMemoryContract";


import {
  CouncilDecisionContextWorkingMemoryStore,
} from "./CouncilDecisionContextWorkingMemoryStore";


export class CouncilDecisionContextWorkingMemoryRuntime {

  private readonly store:
    CouncilDecisionContextWorkingMemoryStore;


  constructor(
    store?:
      CouncilDecisionContextWorkingMemoryStore,
  ) {

    this.store =
      store ??
      new CouncilDecisionContextWorkingMemoryStore();

  }


  remember(
    requester:
      string,

    context:
      CouncilBicanhEvidenceDecisionContext,
  ):
    CouncilDecisionContextWorkingMemoryEntry {

    const entry:
      CouncilDecisionContextWorkingMemoryEntry = {

      kind:
        "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY",

      requester,

      workId:
        context.workId,

      objective:
        context.objective,

      checkpoint:
        context.checkpoint,

      question:
        context.question,

      assessment:
        context.assessment,

      severity:
        context.severity,

      decisionReady:
        context.decisionReady,

      context,

      rememberedAt:
        new Date().toISOString(),

    };


    this.store.remember(
      entry,
    );


    return entry;

  }


  recall(
    checkpoint?:
      string,
  ) {

    return this.store.recall(
      checkpoint,
    );

  }


  size(): number {

    return this.store.size();

  }


  clear(): void {

    this.store.clear();

  }

}
