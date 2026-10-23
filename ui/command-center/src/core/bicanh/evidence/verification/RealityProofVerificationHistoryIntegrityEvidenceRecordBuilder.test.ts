import { describe, expect, it } from "vitest";

import {
  DefaultRealityProofVerificationHistoryIntegrityEvidenceRecordBuilder,
} from "./RealityProofVerificationHistoryIntegrityEvidenceRecordBuilder.js";

describe(
  "DefaultRealityProofVerificationHistoryIntegrityEvidenceRecordBuilder",
  () => {
    const builder =
      new DefaultRealityProofVerificationHistoryIntegrityEvidenceRecordBuilder();

    const continuity = {
      kind:
        "REALITY_PROOF_VERIFICATION_HISTORY_INTEGRITY_CONTINUITY" as const,
      continuous: true,
      historyLength: 2,
      validityPreserved: true,
      historyLengthPreserved: true,
      identityIntegrityPreserved: true,
      orderingIntegrityPreserved: true,
      stateIntegrityPreserved: true,
      fingerprintIntegrityPreserved: true,
      observations: [
        "INTEGRITY_VALIDITY_PRESERVED",
        "HISTORY_LENGTH_PRESERVED",
        "IDENTITY_INTEGRITY_PRESERVED",
      ],
    };

    it("builds a durable history integrity evidence record", () => {
      const record = builder.build(continuity);

      expect(record.kind).toBe(
        "REALITY_PROOF_VERIFICATION_HISTORY_INTEGRITY_EVIDENCE",
      );

      expect(record.continuous).toBe(true);
      expect(record.historyLength).toBe(2);
      expect(record.validityPreserved).toBe(true);
    });

    it("preserves a rejected continuity state", () => {
      const rejected = {
        ...continuity,
        continuous: false,
        validityPreserved: false,
        identityIntegrityPreserved: false,
      };

      const record = builder.build(rejected);

      expect(record.continuous).toBe(false);
      expect(record.validityPreserved).toBe(false);
      expect(record.identityIntegrityPreserved).toBe(false);
    });

    it("snapshots the observations collection", () => {
      const record = builder.build(continuity);

      expect(record.observations).toEqual(
        continuity.observations,
      );
      expect(record.observations).not.toBe(
        continuity.observations,
      );
    });
  },
);
