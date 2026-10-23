<<<<<<< HEAD
import { generateKeyPairSync } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";

import type { BrowserRealityProofFingerprint } from "../fingerprint/BrowserRealityProofFingerprintContract.js";

import type { DurableRealityProofVerification } from "./DurableRealityProofVerificationContract.js";

import { LiveCouncilBicanhRealityProofVerificationProvider } from "./LiveCouncilBicanhRealityProofVerificationProvider.js";
import {
  isRealityProofAttestationCapabilityFor,
  signRealityProofAttestation,
} from "./RealityProofAttestation.js";

import type { RealityProofVerificationHistory } from "./RealityProofVerificationHistoryContract.js";
import type {
  RealityProofVerificationLifecycleOptions,
} from "./RealityProofVerificationLifecycleContract.js";

const TARGET_URL = "http://127.0.0.1:5173/";
const EXPECTED_FINGERPRINT = "a".repeat(64);
const ALTERNATE_FINGERPRINT = "b".repeat(64);
const EXTERNAL_FINGERPRINT = "c".repeat(64);

const ATTESTATION_VERIFIED_REASON =
  "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID";
=======

import { generateKeyPairSync } from "node:crypto";
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import type {
  BrowserRealityProofArtifact,
} from "../artifact/BrowserRealityProofArtifactContract";

import type {
  BrowserRealityProofFingerprint,
} from "../fingerprint/BrowserRealityProofFingerprintContract";

import type {
  DurableRealityProofVerification,
} from "./DurableRealityProofVerificationContract";

import {
  LiveCouncilBicanhRealityProofVerificationProvider,
} from "./LiveCouncilBicanhRealityProofVerificationProvider";
import { signRealityProofAttestation } from "./RealityProofAttestation";

import type {
  RealityProofVerificationHistory,
} from "./RealityProofVerificationHistoryContract";

const TARGET_URL = "http://127.0.0.1:5173/";
>>>>>>> origin/main

const artifact: BrowserRealityProofArtifact = {
  kind: "BROWSER_REALITY_PROOF_ARTIFACT",
  version: "1.0",
  proofId: "browser-reality-test",
  valid: true,
  source: "REAL_BROWSER_SCREENSHOT",
  url: TARGET_URL,
  title: "MysticOS Browser Reality",
  capturedAt: "2026-10-08T00:00:00.000Z",
  content: {
    visibleText: "MysticOS Browser Reality",
    headings: ["MysticOS Browser Reality"],
    counts: {
      headings: 1,
      interactive: 0,
      totalElements: 3,
    },
  },
  viewport: {
    width: 1280,
    height: 720,
  },
  realityState: "OBSERVED",
  confidence: "HIGH",
  signals: [
    "REAL_SCREENSHOT_PRESENT",
    "PNG_SIGNATURE_VALID",
    "REAL_VIEWPORT_VALID",
    "BROWSER_REALITY_REACHABLE",
  ],
  proof: {
    screenshotPresent: true,
    pngSignatureValid: true,
    viewportValid: true,
    browserRealityReachable: true,
    evidenceAccepted: true,
  },
};

const fingerprint: BrowserRealityProofFingerprint = {
  algorithm: "SHA-256",
<<<<<<< HEAD
  fingerprint: EXPECTED_FINGERPRINT,
=======
  fingerprint: "actual-fingerprint",
>>>>>>> origin/main
};

const verification: DurableRealityProofVerification = {
  kind: "DURABLE_REALITY_PROOF_VERIFICATION",
  verified: true,
  integrityValid: true,
  proofValid: true,
  targetUrlValid: true,
<<<<<<< HEAD
  fingerprint: EXPECTED_FINGERPRINT,
  expectedFingerprint: EXPECTED_FINGERPRINT,
  verifiedAt: "2026-10-08T00:01:00.000Z",
  reasons: ["TARGET_URL_VALID", "REALITY_PROOF_VERIFIED"],
};

const TEST_NOW = Date.parse("2026-10-08T00:01:00.000Z");

=======
  fingerprint: "actual-fingerprint",
  expectedFingerprint: "actual-fingerprint",
  verifiedAt: "2026-10-08T00:01:00.000Z",
  reasons: [
    "TARGET_URL_VALID",
    "REALITY_PROOF_VERIFIED",
  ],
};

const TEST_NOW = Date.parse("2026-10-08T00:01:00.000Z");
>>>>>>> origin/main
const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
  publicKeyEncoding: { type: "spki", format: "pem" },
});

<<<<<<< HEAD
const produce = vi.fn<() => Promise<BrowserRealityProofArtifact>>();
=======
const produce = vi.fn<
  () => Promise<BrowserRealityProofArtifact>
>();
>>>>>>> origin/main

const challenge = {
  kind: "MYSTICOS_REALITY_PROOF_CHALLENGE" as const,
  version: 1 as const,
  nonce: "test-reality-challenge-nonce",
  targetUrl: TARGET_URL,
  expiresAt: new Date(TEST_NOW + 30_000).toISOString(),
};

const attestationExchange = {
  issueChallenge: vi.fn(async () => challenge),
  captureAndAttest: vi.fn(async (nonce: string) => {
    const capturedArtifact = await produce();
<<<<<<< HEAD

=======
>>>>>>> origin/main
    return {
      artifact: capturedArtifact,
      attestation: signRealityProofAttestation(capturedArtifact, {
        nonce,
        targetUrl: TARGET_URL,
        capturedAt: capturedArtifact.capturedAt,
        verifierVersion: "test-verifier/1",
        privateKey,
      }),
    };
  }),
};

const attestationOptions = {
  attestationExchange,
  attestationPublicKey: publicKey,
  attestationMaxAgeMs: 120_000,
  now: () => TEST_NOW,
};

const fingerprintArtifact = vi.fn<
<<<<<<< HEAD
  (artifact: BrowserRealityProofArtifact) => BrowserRealityProofFingerprint
=======
  (
    artifact: BrowserRealityProofArtifact,
  ) => BrowserRealityProofFingerprint
>>>>>>> origin/main
>();

const verify = vi.fn<
  (
    artifact: BrowserRealityProofArtifact,
    expectedFingerprint: string,
    expectedTargetUrl: string,
<<<<<<< HEAD
    additionalReasonsOrOptions?:
      | readonly string[]
      | RealityProofVerificationLifecycleOptions,
=======
    additionalReasons?: readonly string[],
>>>>>>> origin/main
  ) => {
    verification: DurableRealityProofVerification;
    history: RealityProofVerificationHistory;
  }
>();

<<<<<<< HEAD
describe("LiveCouncilBicanhRealityProofVerificationProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    produce.mockResolvedValue(artifact);

    fingerprintArtifact.mockReturnValue(fingerprint);

    verify.mockImplementation(
      (
        capturedArtifact,
        expectedFingerprint,
        expectedTargetUrl,
        additionalReasonsOrOptions = [],
      ) => {
        const lifecycleOptions: RealityProofVerificationLifecycleOptions =
          Array.isArray(additionalReasonsOrOptions)
            ? {
                additionalReasons: additionalReasonsOrOptions,
              }
            : (additionalReasonsOrOptions as RealityProofVerificationLifecycleOptions);

        // A caller-supplied reason must never forge signature provenance.
        const additionalReasons = (
          lifecycleOptions.additionalReasons ?? []
        ).filter((reason) => reason !== ATTESTATION_VERIFIED_REASON);

        const reasons = [
          ...verification.reasons,
          ...additionalReasons.filter(
            (reason) => !verification.reasons.includes(reason),
          ),
        ];

        // The marker is added only when the capability was issued by the
        // real attestation verifier for this exact artifact and target URL.
        if (
          isRealityProofAttestationCapabilityFor(
            lifecycleOptions.attestationCapability,
            capturedArtifact,
            expectedTargetUrl,
          ) &&
          !reasons.includes(ATTESTATION_VERIFIED_REASON)
        ) {
          reasons.push(ATTESTATION_VERIFIED_REASON);
        }

        const verifiedResult: DurableRealityProofVerification = {
          ...verification,
          fingerprint: fingerprint.fingerprint,
          expectedFingerprint,
          reasons,
        };

        return {
          verification: verifiedResult,
          history: {
            kind: "REALITY_PROOF_VERIFICATION_HISTORY",
            entries: [
              {
                verificationId: "verification-provider-test",
                proofFingerprint: verifiedResult.fingerprint,
                state: verifiedResult.verified ? "VERIFIED" : "REJECTED",
                verifiedAt: verifiedResult.verifiedAt,
                reasons: [...verifiedResult.reasons],
              },
            ],
          },
        };
      },
    );
  });

  it("produces and verifies browser Reality Proof with the configured expected fingerprint and target URL", async () => {
    const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
      targetUrl: TARGET_URL,
      expectedFingerprint: EXPECTED_FINGERPRINT,
      ...attestationOptions,
      fingerprintAuthority: {
        fingerprint: fingerprintArtifact,
      },
      verificationLifecycle: {
        verify,
      },
    });

    const result = await provider.verify(TARGET_URL);

    expect(produce).toHaveBeenCalledTimes(1);
    expect(fingerprintArtifact).toHaveBeenCalledWith(artifact);

    expect(verify).toHaveBeenCalledTimes(1);

    const lifecycleCall = verify.mock.calls[0];

    expect(lifecycleCall).toBeDefined();
    expect(lifecycleCall?.[0]).toBe(artifact);
    expect(lifecycleCall?.[1]).toBe(EXPECTED_FINGERPRINT);
    expect(lifecycleCall?.[2]).toBe(TARGET_URL);
    expect(lifecycleCall?.[3]).toEqual({
      attestationCapability: expect.objectContaining({
        kind: "REALITY_PROOF_ATTESTATION_VERIFICATION_CAPABILITY",
      }),
    });

    expect(
      isRealityProofAttestationCapabilityFor(
        lifecycleCall?.[3] &&
        typeof lifecycleCall[3] === "object" &&
        "attestationCapability" in lifecycleCall[3]
          ? (lifecycleCall[3] as RealityProofVerificationLifecycleOptions)
              .attestationCapability
          : undefined,
        artifact,
        TARGET_URL,
      ),
    ).toBe(true);

    expect(result).toEqual({
      ...verification,
      reasons: [
        ...verification.reasons,
        ATTESTATION_VERIFIED_REASON,
      ],
    });
  });

  it("canonicalizes a configured origin before comparing targets", async () => {
    const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
      targetUrl: "http://127.0.0.1:5173",
      expectedFingerprint: EXPECTED_FINGERPRINT,
      ...attestationOptions,
      fingerprintAuthority: {
        fingerprint: fingerprintArtifact,
      },
      verificationLifecycle: {
        verify,
      },
    });

    await expect(provider.verify(TARGET_URL)).resolves.toMatchObject({
      verified: true,
      targetUrlValid: true,
      fingerprint: EXPECTED_FINGERPRINT,
    });
  });

  it("rejects a requested resource that differs from the configured target", async () => {
    const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
      targetUrl: TARGET_URL,
      expectedFingerprint: EXPECTED_FINGERPRINT,
      ...attestationOptions,
      fingerprintAuthority: {
        fingerprint: fingerprintArtifact,
      },
      verificationLifecycle: {
        verify,
      },
    });

    await expect(
      provider.verify("http://127.0.0.1:5173/other-route"),
    ).rejects.toThrow(
      "Reality Proof requested resource does not match the configured target URL",
    );

    expect(produce).not.toHaveBeenCalled();
  });

  it("rejects a lifecycle result that claims verified despite a fingerprint mismatch", async () => {
    verify.mockReturnValue({
      verification: {
        ...verification,
        verified: true,
        fingerprint: EXPECTED_FINGERPRINT,
        expectedFingerprint: ALTERNATE_FINGERPRINT,
      },
      history: {
        kind: "REALITY_PROOF_VERIFICATION_HISTORY",
        entries: [],
      },
    });

    const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
      targetUrl: TARGET_URL,
      expectedFingerprint: EXPECTED_FINGERPRINT,
      ...attestationOptions,
      fingerprintAuthority: {
        fingerprint: fingerprintArtifact,
      },
      verificationLifecycle: {
        verify,
      },
    });

    await expect(provider.verify(TARGET_URL)).rejects.toThrow(
      "Reality Proof lifecycle returned an inconsistent verified result",
    );
  });

  it("returns null when no external expected fingerprint is configured", async () => {
    const original = process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;

    delete process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;

    try {
      const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
        targetUrl: TARGET_URL,
        fingerprintAuthority: {
          fingerprint: () => {
            throw new Error(
              "Fingerprint authority must not be invoked without verification authority",
            );
          },
        },
        verificationLifecycle: {
          verify: () => {
            throw new Error(
              "Verification lifecycle must not start without verification authority",
            );
          },
        },
      });

      const result = await provider.verify(TARGET_URL);

      expect(result).toBeNull();
    } finally {
      if (original === undefined) {
        delete process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;
      } else {
        process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT = original;
      }
    }
  });

  it("fails closed when the configured expected fingerprint is malformed", async () => {
    const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
      targetUrl: TARGET_URL,
      expectedFingerprint: "not-a-sha256-fingerprint",
      ...attestationOptions,
      fingerprintAuthority: {
        fingerprint: fingerprintArtifact,
      },
      verificationLifecycle: {
        verify,
      },
    });

    expect(await provider.verify(TARGET_URL)).toBeNull();
    expect(attestationExchange.issueChallenge).not.toHaveBeenCalled();
    expect(fingerprintArtifact).not.toHaveBeenCalled();
    expect(verify).not.toHaveBeenCalled();
  });

  it("fails closed when the trusted attestation exchange or public key is missing", async () => {
    const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
      targetUrl: TARGET_URL,
      expectedFingerprint: EXPECTED_FINGERPRINT,
      fingerprintAuthority: {
        fingerprint: fingerprintArtifact,
      },
      verificationLifecycle: {
        verify,
      },
    });

    expect(await provider.verify(TARGET_URL)).toBeNull();
    expect(fingerprintArtifact).not.toHaveBeenCalled();
    expect(verify).not.toHaveBeenCalled();
  });

  it("rejects attestation provenance not persisted in the matching history entry", async () => {
    verify.mockReturnValue({
      verification: {
        ...verification,
        reasons: [
          ...verification.reasons,
          ATTESTATION_VERIFIED_REASON,
        ],
      },
      history: {
        kind: "REALITY_PROOF_VERIFICATION_HISTORY",
        entries: [],
      },
    });

    const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
      targetUrl: TARGET_URL,
      expectedFingerprint: EXPECTED_FINGERPRINT,
      ...attestationOptions,
      fingerprintAuthority: {
        fingerprint: fingerprintArtifact,
      },
      verificationLifecycle: {
        verify,
      },
    });

    await expect(provider.verify(TARGET_URL)).rejects.toThrow(
      "Reality Proof lifecycle failed to persist attestation provenance",
    );
  });

  it("rejects a challenge bound to a different target before capture", async () => {
    attestationExchange.issueChallenge.mockResolvedValueOnce({
      ...challenge,
      targetUrl: "https://other.example.test/",
    });

    const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
      targetUrl: TARGET_URL,
      expectedFingerprint: EXPECTED_FINGERPRINT,
      ...attestationOptions,
      fingerprintAuthority: {
        fingerprint: fingerprintArtifact,
      },
      verificationLifecycle: {
        verify,
      },
    });

    await expect(provider.verify(TARGET_URL)).rejects.toThrow(
      "Reality Proof challenge is malformed, expired, or bound to another target",
    );

    expect(attestationExchange.captureAndAttest).not.toHaveBeenCalled();
    expect(fingerprintArtifact).not.toHaveBeenCalled();
  });

  it("rejects an attestation with an invalid signature before fingerprint verification", async () => {
    const validExchangeResult = await attestationExchange.captureAndAttest(
      challenge.nonce,
    );

    attestationExchange.captureAndAttest.mockResolvedValueOnce({
      ...validExchangeResult,
      attestation: {
        ...validExchangeResult.attestation,
        signature: "invalid-signature",
      },
    });

    const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
      targetUrl: TARGET_URL,
      expectedFingerprint: EXPECTED_FINGERPRINT,
      ...attestationOptions,
      fingerprintAuthority: {
        fingerprint: fingerprintArtifact,
      },
      verificationLifecycle: {
        verify,
      },
    });

    await expect(provider.verify(TARGET_URL)).rejects.toThrow(
      "Reality Proof attestation signature is invalid",
    );

    expect(fingerprintArtifact).not.toHaveBeenCalled();
    expect(verify).not.toHaveBeenCalled();
  });

  it("does not derive the expected fingerprint from the captured artifact", async () => {
    const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
      targetUrl: TARGET_URL,
      expectedFingerprint: EXTERNAL_FINGERPRINT,
      ...attestationOptions,
      fingerprintAuthority: {
        fingerprint: fingerprintArtifact,
      },
      verificationLifecycle: {
        verify,
      },
    });

    verify.mockReturnValue({
      verification: {
        ...verification,
        verified: false,
        expectedFingerprint: EXTERNAL_FINGERPRINT,
        reasons: [
          "INTEGRITY_INVALID",
          "REALITY_PROOF_REJECTED",
          ATTESTATION_VERIFIED_REASON,
        ],
      },
      history: {
        kind: "REALITY_PROOF_VERIFICATION_HISTORY",
        entries: [
          {
            verificationId: "verification-external-fingerprint",
            proofFingerprint: fingerprint.fingerprint,
            state: "REJECTED",
            verifiedAt: verification.verifiedAt,
            reasons: [
              "INTEGRITY_INVALID",
              "REALITY_PROOF_REJECTED",
              ATTESTATION_VERIFIED_REASON,
            ],
          },
        ],
      },
    });

    await provider.verify(TARGET_URL);

    const lifecycleCall = verify.mock.calls[0];

    expect(lifecycleCall).toBeDefined();
    expect(lifecycleCall?.[0]).toBe(artifact);
    expect(lifecycleCall?.[1]).toBe(EXTERNAL_FINGERPRINT);
    expect(lifecycleCall?.[2]).toBe(TARGET_URL);
    expect(lifecycleCall?.[3]).toEqual({
      attestationCapability: expect.objectContaining({
        kind: "REALITY_PROOF_ATTESTATION_VERIFICATION_CAPABILITY",
      }),
    });

    expect(lifecycleCall?.[1]).not.toBe(fingerprint.fingerprint);
  });
});
=======
describe(
  "LiveCouncilBicanhRealityProofVerificationProvider",
  () => {
    beforeEach(() => {
      vi.clearAllMocks();

      produce.mockResolvedValue(artifact);

      fingerprintArtifact.mockReturnValue(fingerprint);

      verify.mockReturnValue({
        verification,
        history: {
          kind: "REALITY_PROOF_VERIFICATION_HISTORY",
          entries: [],
        },
      });
    });

    it(
      "produces and verifies browser Reality Proof with the configured expected fingerprint and target URL",
      async () => {
        const provider =
          new LiveCouncilBicanhRealityProofVerificationProvider({
            targetUrl: TARGET_URL,
            expectedFingerprint: "actual-fingerprint",
            ...attestationOptions,
            fingerprintAuthority: {
              fingerprint: fingerprintArtifact,
            },
            verificationLifecycle: {
              verify,
            },
          });

        const result = await provider.verify(TARGET_URL);

        expect(produce).toHaveBeenCalledTimes(1);

        expect(fingerprintArtifact).toHaveBeenCalledWith(
          artifact,
        );

        expect(verify).toHaveBeenCalledWith(
          artifact,
          "actual-fingerprint",
          TARGET_URL,
          ["REALITY_PROOF_ATTESTATION_SIGNATURE_VALID"],
        );

        expect(result).toEqual({
          ...verification,
          reasons: [
            ...verification.reasons,
            "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID",
          ],
        });
      },
    );

    it(
      "rejects a requested resource that differs from the configured target",
      async () => {
        const provider =
          new LiveCouncilBicanhRealityProofVerificationProvider({
            targetUrl: TARGET_URL,
            expectedFingerprint: "actual-fingerprint",
            ...attestationOptions,
            fingerprintAuthority: { fingerprint: fingerprintArtifact },
            verificationLifecycle: { verify },
          });

        await expect(
          provider.verify("http://127.0.0.1:5173/other-route"),
        ).rejects.toThrow(
          "Reality Proof requested resource does not match the configured target URL",
        );

        expect(produce).not.toHaveBeenCalled();
      },
    );

    it(
      "rejects a lifecycle result that claims verified despite a fingerprint mismatch",
      async () => {
        verify.mockReturnValue({
          verification: {
            ...verification,
            verified: true,
            fingerprint: "actual-fingerprint",
            expectedFingerprint: "different-expected-fingerprint",
          },
          history: {
            kind: "REALITY_PROOF_VERIFICATION_HISTORY",
            entries: [],
          },
        });

        const provider =
          new LiveCouncilBicanhRealityProofVerificationProvider({
            targetUrl: TARGET_URL,
            expectedFingerprint: "actual-fingerprint",
            ...attestationOptions,
            fingerprintAuthority: { fingerprint: fingerprintArtifact },
            verificationLifecycle: { verify },
          });

        await expect(provider.verify(TARGET_URL)).rejects.toThrow(
          "Reality Proof lifecycle returned an inconsistent verified result",
        );
      },
    );

    it(
      "returns null when no external expected fingerprint is configured",
      async () => {
        const original =
          process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;

        delete process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;

        try {
          const provider =
            new LiveCouncilBicanhRealityProofVerificationProvider({
              targetUrl: TARGET_URL,
fingerprintAuthority: {
                fingerprint: () => {
                  throw new Error(
                    "Fingerprint authority must not be invoked without verification authority",
                  );
                },
              },
              verificationLifecycle: {
                verify: () => {
                  throw new Error(
                    "Verification lifecycle must not start without verification authority",
                  );
                },
              },
            });

          const result = await provider.verify(TARGET_URL);

          expect(result).toBeNull();
        } finally {
          if (original === undefined) {
            delete process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;
          } else {
            process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT =
              original;
          }
        }
      },
    );

    it(
      "rejects unsafe configured target URLs before issuing a challenge",
      () => {
        expect(
          () =>
            new LiveCouncilBicanhRealityProofVerificationProvider({
              targetUrl: "file:///etc/passwd",
              expectedFingerprint: "actual-fingerprint",
              ...attestationOptions,
            }),
        ).toThrow("Reality Proof configured target must be HTTP(S) without credentials");
        expect(attestationExchange.issueChallenge).not.toHaveBeenCalled();
      },
    );

    it(
      "fails closed when the trusted attestation exchange or public key is missing",
      async () => {
        const provider =
          new LiveCouncilBicanhRealityProofVerificationProvider({
            targetUrl: TARGET_URL,
            expectedFingerprint: "actual-fingerprint",
            fingerprintAuthority: { fingerprint: fingerprintArtifact },
            verificationLifecycle: { verify },
          });

        expect(await provider.verify(TARGET_URL)).toBeNull();
        expect(fingerprintArtifact).not.toHaveBeenCalled();
        expect(verify).not.toHaveBeenCalled();
      },
    );

    it(
      "rejects a challenge bound to a different target before capture",
      async () => {
        attestationExchange.issueChallenge.mockResolvedValueOnce({
          ...challenge,
          targetUrl: "https://other.example.test/",
        });

        const provider =
          new LiveCouncilBicanhRealityProofVerificationProvider({
            targetUrl: TARGET_URL,
            expectedFingerprint: "actual-fingerprint",
            ...attestationOptions,
            fingerprintAuthority: { fingerprint: fingerprintArtifact },
            verificationLifecycle: { verify },
          });

        await expect(provider.verify(TARGET_URL)).rejects.toThrow(
          "Reality Proof challenge is malformed, expired, or bound to another target",
        );
        expect(attestationExchange.captureAndAttest).not.toHaveBeenCalled();
        expect(fingerprintArtifact).not.toHaveBeenCalled();
      },
    );

    it(
      "rejects an attestation with an invalid signature before fingerprint verification",
      async () => {
        const validExchangeResult = await attestationExchange.captureAndAttest(challenge.nonce);
        attestationExchange.captureAndAttest.mockResolvedValueOnce({
          ...validExchangeResult,
          attestation: {
            ...validExchangeResult.attestation,
            signature: "invalid-signature",
          },
        });

        const provider =
          new LiveCouncilBicanhRealityProofVerificationProvider({
            targetUrl: TARGET_URL,
            expectedFingerprint: "actual-fingerprint",
            ...attestationOptions,
            fingerprintAuthority: { fingerprint: fingerprintArtifact },
            verificationLifecycle: { verify },
          });

        await expect(provider.verify(TARGET_URL)).rejects.toThrow(
          "Reality Proof attestation signature is invalid",
        );
        expect(fingerprintArtifact).not.toHaveBeenCalled();
        expect(verify).not.toHaveBeenCalled();
      },
    );

    it(
      "does not derive the expected fingerprint from the captured artifact",
      async () => {
        const provider =
          new LiveCouncilBicanhRealityProofVerificationProvider({
            targetUrl: TARGET_URL,
            expectedFingerprint:
              "externally-configured-fingerprint",
            ...attestationOptions,
            fingerprintAuthority: {
              fingerprint: fingerprintArtifact,
            },
            verificationLifecycle: {
              verify,
            },
          });

        verify.mockReturnValue({
          verification: {
            ...verification,
            verified: false,
            expectedFingerprint: "externally-configured-fingerprint",
            reasons: ["INTEGRITY_INVALID", "REALITY_PROOF_REJECTED"],
          },
          history: {
            kind: "REALITY_PROOF_VERIFICATION_HISTORY",
            entries: [],
          },
        });

        await provider.verify(TARGET_URL);

        expect(verify).toHaveBeenCalledWith(
          artifact,
          "externally-configured-fingerprint",
          TARGET_URL,
          ["REALITY_PROOF_ATTESTATION_SIGNATURE_VALID"],
        );

        expect(verify).not.toHaveBeenCalledWith(
          artifact,
          fingerprint.fingerprint,
          TARGET_URL,
          ["REALITY_PROOF_ATTESTATION_SIGNATURE_VALID"],
        );
      },
    );
  },
);
>>>>>>> origin/main
