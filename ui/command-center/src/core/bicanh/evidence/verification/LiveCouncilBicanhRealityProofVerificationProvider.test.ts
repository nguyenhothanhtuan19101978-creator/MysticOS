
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

import type {
  RealityProofVerificationHistory,
} from "./RealityProofVerificationHistoryContract";

const TARGET_URL = "http://127.0.0.1:5173/";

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
  fingerprint: "actual-fingerprint",
};

const verification: DurableRealityProofVerification = {
  kind: "DURABLE_REALITY_PROOF_VERIFICATION",
  verified: true,
  integrityValid: true,
  proofValid: true,
  targetUrlValid: true,
  fingerprint: "actual-fingerprint",
  expectedFingerprint: "actual-fingerprint",
  verifiedAt: "2026-10-08T00:01:00.000Z",
  reasons: [
    "TARGET_URL_VALID",
    "REALITY_PROOF_VERIFIED",
  ],
};

const produce = vi.fn<
  () => Promise<BrowserRealityProofArtifact>
>();

const fingerprintArtifact = vi.fn<
  (
    artifact: BrowserRealityProofArtifact,
  ) => BrowserRealityProofFingerprint
>();

const verify = vi.fn<
  (
    artifact: BrowserRealityProofArtifact,
    expectedFingerprint: string,
    expectedTargetUrl: string,
  ) => {
    verification: DurableRealityProofVerification;
    history: RealityProofVerificationHistory;
  }
>();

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
            artifactProducer: {
              produce,
            },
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
        );

        expect(result).toEqual(verification);
      },
    );

    it(
      "rejects a requested resource that differs from the configured target",
      async () => {
        const provider =
          new LiveCouncilBicanhRealityProofVerificationProvider({
            targetUrl: TARGET_URL,
            expectedFingerprint: "actual-fingerprint",
            artifactProducer: { produce },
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
            artifactProducer: { produce },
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
              artifactProducer: {
                produce: async () => {
                  throw new Error(
                    "Artifact production must not start without verification authority",
                  );
                },
              },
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
      "does not derive the expected fingerprint from the captured artifact",
      async () => {
        const provider =
          new LiveCouncilBicanhRealityProofVerificationProvider({
            targetUrl: TARGET_URL,
            expectedFingerprint:
              "externally-configured-fingerprint",
            artifactProducer: {
              produce,
            },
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
        );

        expect(verify).not.toHaveBeenCalledWith(
          artifact,
          fingerprint.fingerprint,
          TARGET_URL,
        );
      },
    );
  },
);