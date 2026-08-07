/**
 * MCK-AUTO-017.4
 *
 * Development Memory Evidence Adapter v0.1
 *
 * Bridges development evidence
 * into memory intelligence context.
 */

import type {
  DevelopmentMemoryEvidenceRecord,
} from "./DevelopmentMemoryEvidenceContract";

import type {
  DevelopmentMemoryEvidence,
} from "./DevelopmentMemoryContract";

export class DevelopmentMemoryEvidenceAdapter {
  attach(
    evidence: DevelopmentMemoryEvidenceRecord,
  ): DevelopmentMemoryEvidence {
    return {
      id: evidence.id,

      type: evidence.type,

      reference: evidence.source,

      summary: evidence.summary,
    };
  }
}