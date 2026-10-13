
import { describe, expect, it } from "vitest";

import {
  JsonRealityProofVerificationSerializer,
} from "./JsonRealityProofVerificationSerializer.js";

function validRecord() {
  return {
    kind: "DURABLE_REALITY_PROOF_VERIFICATION" as const,
    verified: true,
    integrityValid: true,
    proofValid: true,
    targetUrlValid: true,
    fingerprint: "abc123",
    expectedFingerprint: "abc123",
    verifiedAt: "2026-08-23T19:40:00.000Z",
    reasons: [
      "INTEGRITY_VALID",
      "PROOF_VALID",
      "TARGET_URL_VALID",
      "REALITY_PROOF_VERIFIED",
    ],
  };
}

describe("JsonRealityProofVerificationSerializer", () => {
  it("round-trips a durable verification record", () => {
    const serializer =
      new JsonRealityProofVerificationSerializer();

    const original = validRecord();

    const serialized =
      serializer.serialize(original);

    const recovered =
      serializer.recover(serialized);

    expect(recovered).toEqual(original);
  });

  it("preserves verification state after recovery", () => {
    const serializer =
      new JsonRealityProofVerificationSerializer();

    const recovered =
      serializer.recover(
        serializer.serialize(validRecord()),
      );

    expect(recovered.verified).toBe(true);
    expect(recovered.integrityValid).toBe(true);
    expect(recovered.proofValid).toBe(true);
    expect(recovered.targetUrlValid).toBe(true);
    expect(recovered.fingerprint).toBe("abc123");
    expect(recovered.expectedFingerprint).toBe(
      "abc123",
    );
    expect(recovered.reasons).toContain(
      "TARGET_URL_VALID",
    );
    expect(recovered.reasons).toContain(
      "REALITY_PROOF_VERIFIED",
    );
  });

  it("preserves a failed target URL verification", () => {
    const serializer =
      new JsonRealityProofVerificationSerializer();

    const original = {
      ...validRecord(),
      verified: false,
      targetUrlValid: false,
      reasons: [
        "INTEGRITY_VALID",
        "PROOF_VALID",
        "TARGET_URL_INVALID",
      ],
    };

    const recovered =
      serializer.recover(
        serializer.serialize(original),
      );

    expect(recovered.verified).toBe(false);
    expect(recovered.targetUrlValid).toBe(false);
    expect(recovered.reasons).toContain(
      "TARGET_URL_INVALID",
    );
  });

  it("rejects malformed or incompatible records", () => {
    const serializer =
      new JsonRealityProofVerificationSerializer();

    expect(() =>
      serializer.recover("{invalid"),
    ).toThrow(
      "INVALID_REALITY_PROOF_VERIFICATION_JSON",
    );

    expect(() =>
      serializer.recover(
        JSON.stringify({
          kind: "UNKNOWN",
        }),
      ),
    ).toThrow(
      "INCOMPATIBLE_REALITY_PROOF_VERIFICATION_KIND",
    );

    expect(() =>
      serializer.recover(
        JSON.stringify({
          kind:
            "DURABLE_REALITY_PROOF_VERIFICATION",
          verified: "yes",
        }),
      ),
    ).toThrow(
      "INVALID_REALITY_PROOF_VERIFICATION_STATUS",
    );
  });

  it("rejects records missing targetUrlValid", () => {
    const serializer =
      new JsonRealityProofVerificationSerializer();

    const record = validRecord();
    const { targetUrlValid: _removed, ...recordWithoutTargetUrl } =
      record;

    expect(() =>
      serializer.recover(
        JSON.stringify(recordWithoutTargetUrl),
      ),
    ).toThrow(
      "INVALID_REALITY_PROOF_TARGET_URL_STATUS",
    );
  });

  it("rejects a non-boolean targetUrlValid", () => {
    const serializer =
      new JsonRealityProofVerificationSerializer();

    expect(() =>
      serializer.recover(
        JSON.stringify({
          ...validRecord(),
          targetUrlValid: "yes",
        }),
      ),
    ).toThrow(
      "INVALID_REALITY_PROOF_TARGET_URL_STATUS",
    );
  });
});