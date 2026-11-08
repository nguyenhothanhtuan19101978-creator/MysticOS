import type {
  CouncilBicanhEvidenceFinding,
} from "../evidence/CouncilBicanhEvidenceFindingContract";

import type {
  CouncilEvidenceWorkingMemoryEntry,
} from "./CouncilEvidenceWorkingMemoryContract";

import {
  CouncilEvidenceWorkingMemoryStore,
} from "./CouncilEvidenceWorkingMemoryStore";

import type {
  CouncilWorkingMemoryPersistence,
} from "./CouncilWorkingMemoryIndexedDbPersistence";

export class CouncilWorkingMemoryRuntime {
  private readonly store: CouncilEvidenceWorkingMemoryStore;
  private readonly persistence?: CouncilWorkingMemoryPersistence;

  constructor(
    store?: CouncilEvidenceWorkingMemoryStore,
    persistence?: CouncilWorkingMemoryPersistence,
  ) {
    this.store = store ?? new CouncilEvidenceWorkingMemoryStore();
    this.persistence = persistence;
  }

  getStore(): CouncilEvidenceWorkingMemoryStore {
    return this.store;
  }

  recordFinding(
    finding: CouncilBicanhEvidenceFinding,
  ): CouncilEvidenceWorkingMemoryEntry {
    const entry: CouncilEvidenceWorkingMemoryEntry = {
      kind: "COUNCIL_EVIDENCE_WORKING_MEMORY_ENTRY",
      id: finding.workId
        ? `council-evidence:${finding.workId}:${finding.checkpoint}`
        : crypto.randomUUID(),
      checkpoint: finding.checkpoint,
      assessment: finding.assessment,
      finding: finding.finding,
      recommendation: finding.recommendation,
      references: [
        {
          evidenceId: finding.checkpoint,
          checkpoint: finding.checkpoint,
          source: "BICANH",
          kind: "BUNDLE",
          capturedAt: finding.capturedAt,
        },
      ],
      createdAt: new Date().toISOString(),
    };

    this.store.remember(entry);
    return entry;
  }

  /**
   * Persist the privacy-minimized metadata projection before the caller
   * reports the finding as durably remembered. The full finding stays in
   * volatile memory only.
   */
  async recordFindingDurably(
    finding: CouncilBicanhEvidenceFinding,
  ): Promise<CouncilEvidenceWorkingMemoryEntry> {
    const entry = this.recordFinding(finding);
    if (this.persistence) {
      await this.persistence.recordEvidenceFinding(finding);
    }
    return entry;
  }

  recall(
    checkpoint?: string,
  ): readonly CouncilEvidenceWorkingMemoryEntry[] {
    return this.store.recall({ checkpoint });
  }
}
