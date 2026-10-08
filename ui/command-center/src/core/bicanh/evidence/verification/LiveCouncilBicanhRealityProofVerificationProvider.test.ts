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


const artifact: BrowserRealityProofArtifact = {
  kind:
    "BROWSER_REALITY_PROOF_ARTIFACT",

  version:
    "1.0",

  proofId:
    "browser-reality-test",

  valid:
    true,

  source:
    "REAL_BROWSER_SCREENSHOT",

  url:
    "http://127.0.0.1:5173/",

  title:
    "MysticOS Browser Reality",

  capturedAt:
    "2026-10-08T00:00:00.000Z",

  content: {
    visibleText:
      "MysticOS Browser Reality",

    headings: [
      "MysticOS Browser Reality",
    ],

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

  realityState:
    "OBSERVED",

  confidence:
    "HIGH",

  signals: [
    "REAL_SCREENSHOT_PRESENT",
    "PNG_SIGNATURE_VALID",
    "REAL_VIEWPORT_VALID",
    "BROWSER_REALITY_REACHABLE",
  ],

  proof: {
    screenshotPresent:
      true,

    pngSignatureValid:
      true,

    viewportValid:
      true,

    browserRealityReachable:
      true,

    evidenceAccepted:
      true,
  },
};


const fingerprint: BrowserRealityProofFingerprint = {
  algorithm:
    "SHA-256",

  fingerprint:
    "actual-fingerprint",
};


const verification:
  DurableRealityProofVerification = {
    kind:
      "DURABLE_REALITY_PROOF_VERIFICATION",

    verified:
      true,

    integrityValid:
      true,

    proofValid:
      true,

    fingerprint:
      "actual-fingerprint",

    expectedFingerprint:
      "expected-fingerprint",

    verifiedAt:
      "2026-10-08T00:01:00.000Z",

    reasons: [
      "REALITY_PROOF_VERIFIED",
    ],
  };


const produce =
  vi.fn<
    () =>
      Promise<BrowserRealityProofArtifact>
  >();

const fingerprintArtifact =
  vi.fn<
    (
      artifact: BrowserRealityProofArtifact,
    ) => BrowserRealityProofFingerprint
  >();

const verify =
  vi.fn<
    (
      artifact: BrowserRealityProofArtifact,
      expectedFingerprint: string,
    ) => {
      verification: DurableRealityProofVerification;
      history: unknown;
    }
  >();


describe(
  "LiveCouncilBicanhRealityProofVerificationProvider",
  () => {

    beforeEach(() => {
      vi.clearAllMocks();

      produce.mockResolvedValue(
        artifact,
      );

      fingerprintArtifact.mockReturnValue(
        fingerprint,
      );

      verify.mockReturnValue({
        verification,
        history: {
          kind:
            "REALITY_PROOF_VERIFICATION_HISTORY",

          entries: [],
        },
      });
    });


    it(
      "produces and verifies browser Reality Proof with the configured expected fingerprint",
      async () => {

        const provider =
          new LiveCouncilBicanhRealityProofVerificationProvider({
            expectedFingerprint:
              "expected-fingerprint",
          });

        (
          provider as unknown as {
            artifactProducer: {
              produce: typeof produce;
            };

            fingerprintAuthority: {
              fingerprint: typeof fingerprintArtifact;
            };

            verificationLifecycle: {
              verify: typeof verify;
            };
          }
        ).artifactProducer.produce =
          produce;

        (
          provider as unknown as {
            artifactProducer: {
              produce: typeof produce;
            };

            fingerprintAuthority: {
              fingerprint: typeof fingerprintArtifact;
            };

            verificationLifecycle: {
              verify: typeof verify;
            };
          }
        ).fingerprintAuthority.fingerprint =
          fingerprintArtifact;

        (
          provider as unknown as {
            artifactProducer: {
              produce: typeof produce;
            };

            fingerprintAuthority: {
              fingerprint: typeof fingerprintArtifact;
            };

            verificationLifecycle: {
              verify: typeof verify;
            };
          }
        ).verificationLifecycle.verify =
          verify;

        const result =
          await provider.verify(
            "http://127.0.0.1:5173/",
          );

        expect(
          produce,
        )
          .toHaveBeenCalledTimes(1);

        expect(
          fingerprintArtifact,
        )
          .toHaveBeenCalledWith(
            artifact,
          );

        expect(
          verify,
        )
          .toHaveBeenCalledWith(
            artifact,
            "expected-fingerprint",
          );

        expect(
          result,
        )
          .toEqual(
            verification,
          );
      },
    );
    it("returns null when no external expected fingerprint is configured", async () => {
  const original =
    process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;

  delete process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;

  try {
    const provider =
      new LiveCouncilBicanhRealityProofVerificationProvider({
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

    const result = await provider.verify(
      "http://127.0.0.1:5173/",
    );

    expect(result).toBeNull();
  } finally {
    if (original === undefined) {
      delete process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;
    } else {
      process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT =
        original;
    }
  }
});

    it(
      "does not derive the expected fingerprint from the captured artifact",
      async () => {

        const provider =
          new LiveCouncilBicanhRealityProofVerificationProvider({
            expectedFingerprint:
              "externally-configured-fingerprint",
          });

        (
          provider as unknown as {
            artifactProducer: {
              produce: typeof produce;
            };

            fingerprintAuthority: {
              fingerprint: typeof fingerprintArtifact;
            };

            verificationLifecycle: {
              verify: typeof verify;
            };
          }
        ).artifactProducer.produce =
          produce;

        (
          provider as unknown as {
            artifactProducer: {
              produce: typeof produce;
            };

            fingerprintAuthority: {
              fingerprint: typeof fingerprintArtifact;
            };

            verificationLifecycle: {
              verify: typeof verify;
            };
          }
        ).fingerprintAuthority.fingerprint =
          fingerprintArtifact;

        (
          provider as unknown as {
            artifactProducer: {
              produce: typeof produce;
            };

            fingerprintAuthority: {
              fingerprint: typeof fingerprintArtifact;
            };

            verificationLifecycle: {
              verify: typeof verify;
            };
          }
        ).verificationLifecycle.verify =
          verify;

        await provider.verify(
          "http://127.0.0.1:5173/",
        );

        expect(
          verify,
        )
          .toHaveBeenCalledWith(
            artifact,
            "externally-configured-fingerprint",
          );

        expect(
          verify,
        )
          .not
          .toHaveBeenCalledWith(
            artifact,
            fingerprint.fingerprint,
          );
      },
    );

  },
);
