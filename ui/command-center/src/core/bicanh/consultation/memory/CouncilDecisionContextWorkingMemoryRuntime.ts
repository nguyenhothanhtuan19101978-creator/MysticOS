import type {
  CouncilBicanhEvidenceDecisionContext,
} from "../evidence/CouncilBicanhEvidenceDecisionContextContract";

import type {
  CouncilDecisionContextWorkingMemoryEntry,
} from "./CouncilDecisionContextWorkingMemoryContract";

import {
  CouncilDecisionContextWorkingMemoryStore,
} from "./CouncilDecisionContextWorkingMemoryStore";

import type {
  CouncilWorkingMemoryPersistence,
} from "./CouncilWorkingMemoryIndexedDbPersistence";

export class CouncilDecisionContextWorkingMemoryRuntime {
  private readonly store: CouncilDecisionContextWorkingMemoryStore;
  private readonly persistence?: CouncilWorkingMemoryPersistence;

  constructor(
    store?: CouncilDecisionContextWorkingMemoryStore,
    persistence?: CouncilWorkingMemoryPersistence,
  ) {
    this.store = store ?? new CouncilDecisionContextWorkingMemoryStore();
    this.persistence = persistence;
  }

  remember(
    requester: string,
    context: CouncilBicanhEvidenceDecisionContext,
  ): CouncilDecisionContextWorkingMemoryEntry {
    const entry: CouncilDecisionContextWorkingMemoryEntry = {
      kind: "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY",
      requester,
      workId: context.workId,
      objective: context.objective,
      checkpoint: context.checkpoint,
      question: context.question,
      assessment: context.assessment,
      severity: context.severity,
      decisionReady: context.decisionReady,
      context,
      rememberedAt: new Date().toISOString(),
    };

    this.store.remember(entry);
    return entry;
  }

  /**
   * The complete context remains volatile. Only its allowlisted, hashed
   * recovery metadata is committed to IndexedDB, and the write is awaited.
   */
  async rememberDurably(
    requester: string,
    context: CouncilBicanhEvidenceDecisionContext,
  ): Promise<CouncilDecisionContextWorkingMemoryEntry> {
    const entry = this.remember(requester, context);
    if (this.persistence) {
      await this.persistence.recordDecisionContext(context);
    }
    return entry;
  }

  recall(checkpoint?: string) {
    return this.store.recall(checkpoint);
  }

  size(): number {
    return this.store.size();
  }

  clear(): void {
    this.store.clear();
  }
}
