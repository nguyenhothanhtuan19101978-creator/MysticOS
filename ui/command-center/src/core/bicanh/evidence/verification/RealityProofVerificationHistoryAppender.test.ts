import { describe, expect, it } from "vitest";

import {
  DefaultRealityProofVerificationHistoryAppender,
} from "./RealityProofVerificationHistoryAppender.js";

describe(
  "DefaultRealityProofVerificationHistoryAppender",
  () => {
    const createHistory = () => ({
      kind: "REALITY_PROOF_VERIFICATION_HISTORY" as const,
      entries: [],
    });

    it("appends a new verification without altering existing history", () => {
      const appender =
        new DefaultRealityProofVerificationHistoryAppender();

      const originalEntry = {
        verificationId: "verification-001",
        proofFingerprint: "sha256:first",
        state: "VERIFIED" as const,
        verifiedAt: "2026-08-23T19:00:00.000Z",
        reasons: ["PROOF_INTEGRITY_VALID"],
      };

      const history = appender.append(
        createHistory(),
        originalEntry,
      );

      const nextHistory = appender.append(history, {
        verificationId: "verification-002",
        proofFingerprint: "sha256:second",
        state: "VERIFIED",
        verifiedAt: "2026-08-23T19:05:00.000Z",
        reasons: ["PROOF_INTEGRITY_VALID"],
      });

      expect(history.entries).toHaveLength(1);
      expect(nextHistory.entries).toHaveLength(2);
      expect(nextHistory.entries[0]).toEqual(originalEntry);
    });

    it("preserves rejected verification as rejected history", () => {
      const appender =
        new DefaultRealityProofVerificationHistoryAppender();

      const history = appender.append(
        createHistory(),
        {
          verificationId: "verification-rejected",
          proofFingerprint: "sha256:tamp",
          state: "REJECTED",
          verifiedAt: "2026-08-23T19:10:00.000Z",
          reasons: ["PROOF_FINGERPRINT_MISMATCH"],
        },
      );

      expect(history.entries[0].state).toBe("REJECTED");
      expect(history.entries[0].reasons).toEqual([
        "PROOF_FINGERPRINT_MISMATCH",
      ]);
    });

    it("rejects duplicate verification identities", () => {
      const appender =
        new DefaultRealityProofVerificationHistoryAppender();

      const history = appender.append(
        createHistory(),
        {
          verificationId: "verification-duplicate",
          proofFingerprint: "sha256:first",
          state: "VERIFIED",
          verifiedAt: "2026-08-23T19:15:00.000Z",
          reasons: ["PROOF_INTEGRITY_VALID"],
        },
      );

      expect(() =>
        appender.append(history, {
          verificationId: "verification-duplicate",
          proofFingerprint: "sha256:changed",
          state: "VERIFIED",
          verifiedAt: "2026-08-23T19:16:00.000Z",
          reasons: ["ALTERED"],
        }),
      ).toThrow(
        "REALITY_PROOF_VERIFICATION_HISTORY_DUPLICATE_ID",
      );
    });
  },
);
