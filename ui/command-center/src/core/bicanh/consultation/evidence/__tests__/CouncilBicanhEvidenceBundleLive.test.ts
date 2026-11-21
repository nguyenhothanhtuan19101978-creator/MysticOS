import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  queryBus,
} from "../../../../communication";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import type {
  CouncilBicanhEvidenceBundle,
} from "../../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type {
  CouncilBicanhRealityProofVerificationProvider,
} from "../../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

import type {
  DurableRealityProofVerification,
} from "../../../evidence/verification/DurableRealityProofVerificationContract";


const createVerifiedRealityProof =
  (): DurableRealityProofVerification => ({
    kind:
      "DURABLE_REALITY_PROOF_VERIFICATION",


    verified: true,
    integrityValid: true,
    proofValid: true,
    targetUrlValid: true,

    fingerprint:
      "test-reality-proof-fingerprint",

    expectedFingerprint:
      "test-reality-proof-fingerprint",

    verifiedAt:
      "2026-10-08T00:00:00.000Z",

    reasons: [
      "TEST_REALITY_PROOF_VERIFIED",
    ],
  });


describe(
  "MCK-BI-CANH-CONSULTATION-013.3 � Council Live Evidence Bundle",
  () => {

    it(
      "Council requests live evidence bundle through Bi-C?nh communication",
      async () => {

        await bootCommunication(
          new NodeCouncilBicanhEvidenceFileProvider(),
        );

        document.body.innerHTML = `
          <main>
            <h1>MysticOS</h1>
            <p>Council Live Evidence</p>
            <button type="button">Consultation</button>
          </main>
        `;

        const securityContext =
          createTestSecurityContext();

        const bundle =
          await queryBus.executeAsync<
            CouncilBicanhEvidenceBundle
          >({

            name:
              "GET_EVIDENCE_BUNDLE",

            payload: {

              requester:
                "COUNCIL",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-013.3",

              resource:
                "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

              securityContext,

            },

          });

        expect(
          bundle,
        )
          .not
          .toBeNull();

        expect(
          bundle?.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_BUNDLE",
          );

        expect(
          bundle?.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-013.3",
          );

        expect(
          bundle?.content,
        )
          .toBeDefined();

        expect(
          bundle?.runtime,
        )
          .toBeDefined();

        expect(
          bundle?.fileEvidence,
        )
          .toBeDefined();

        expect(
          bundle?.manifest,
        )
          .toBeDefined();

        expect(
          bundle?.realityProofVerification,
        )
          .toBeDefined();

        expect(
          bundle?.manifest.sources,
        )
          .toEqual([
            "BICANH_CONTENT",
            "BICANH_RUNTIME",
            "BICANH_FILE_EVIDENCE",
          ]);

        expect(
          bundle?.manifest.capabilities,
        )
          .toEqual([
            "GET_CONTENT",
            "GET_RUNTIME",
            "GET_FILE_EVIDENCE",
          ]);

        expect(
          bundle?.fileEvidence?.available,
        )
          .toBe(
            true,
          );

        expect(
          bundle?.fileEvidence?.evidence,
        )
          .not
          .toBeNull();

        expect(
          bundle?.fileEvidence?.evidence?.kind,
        )
          .toBe(
            "FILE_CONTENT",
          );

        expect(
          bundle?.fileEvidence?.evidence?.content,
        )
          .toContain(
            "COUNCIL_EVIDENCE_SENTINEL_001",
          );

        expect(
          bundle?.manifest.complete,
        )
          .toBe(
            true,
          );
      },
    );


    it(
      "fails closed when Council does not specify an evidence resource",
      async () => {

        const securityContext =
          createTestSecurityContext();

        await expect(
          queryBus.executeAsync<
            CouncilBicanhEvidenceBundle
          >({

            name:
              "GET_EVIDENCE_BUNDLE",

            payload: {

              requester:
                "COUNCIL",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-013.3-RESOURCE-BOUNDARY",

              securityContext,

            },

          }),
        )
          .rejects
          .toThrow(
            "Council Evidence Bundle requires an evidence resource",
          );
      },
    );

        it(
      "keeps Reality Proof verification unavailable when no external fingerprint authority exists",
      async () => {

        const original =
          process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;

        delete process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;

        try {

          const realityProofVerificationProvider:
            CouncilBicanhRealityProofVerificationProvider =
            {
              verify: async () => null,
            };

          await bootCommunication(
            new NodeCouncilBicanhEvidenceFileProvider(),
            undefined,
            undefined,
            undefined,
            realityProofVerificationProvider,
          );

          document.body.innerHTML = `
            <main>
              <h1>MysticOS Reality</h1>
              <p>No external verification authority</p>
            </main>
          `;

          const securityContext =
            createTestSecurityContext();

          const bundle =
            await queryBus.executeAsync<
              CouncilBicanhEvidenceBundle
            >({

              name:
                "GET_EVIDENCE_BUNDLE",

              payload: {

                requester:
                  "COUNCIL",

                checkpoint:
                  "MCK-BI-CANH-CONSULTATION-013.3-NO-REALITY-AUTHORITY",

                resource:
                  "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

                securityContext,

              },

            });

          expect(
            bundle?.realityProofVerification,
          )
            .toBeNull();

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
      "carries verified Reality Proof through the live Evidence Bundle",
      async () => {

        const verifiedRealityProof =
          createVerifiedRealityProof();

        const verifyRealityProof = vi.fn(async () => verifiedRealityProof);

        const realityProofVerificationProvider:
          CouncilBicanhRealityProofVerificationProvider =
          {
            verify: verifyRealityProof,
          };

        await bootCommunication(
          new NodeCouncilBicanhEvidenceFileProvider(),
          undefined,
          undefined,
          undefined,
          realityProofVerificationProvider,
        );

        document.body.innerHTML = `
          <main>
            <h1>MysticOS Reality Proof</h1>
            <p>Verified Browser Reality</p>
          </main>
        `;

        const securityContext =
          createTestSecurityContext();

        const bundle =
          await queryBus.executeAsync<
            CouncilBicanhEvidenceBundle
          >({

            name:
              "GET_EVIDENCE_BUNDLE",

            payload: {

              requester:
                "COUNCIL",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-013.3-REALITY-PROOF",

              resource:
                "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

              securityContext,

            },

          });

        expect(
          bundle,
        )
          .not
          .toBeNull();

        expect(
          verifyRealityProof,
        ).toHaveBeenCalledTimes(1);

        // The evidence resource is a .txt artifact, never the trusted page target.
        expect(verifyRealityProof).toHaveBeenCalledWith();

        expect(
          bundle?.realityProofVerification,
        )
          .toEqual(
            verifiedRealityProof,
          );

        expect(
          bundle?.realityProofVerification?.kind,
        )
          .toBe(
            "DURABLE_REALITY_PROOF_VERIFICATION",
          );

        expect(
          bundle?.realityProofVerification?.verified,
        )
          .toBe(
            true,
          );

        expect(
          bundle?.realityProofVerification?.integrityValid,
        )
          .toBe(
            true,
          );

        expect(
          bundle?.realityProofVerification?.proofValid,
        )
          .toBe(
            true,
          );
        expect(
          bundle?.realityProofVerification?.targetUrlValid,
        ).toBe(true);
        expect(
          bundle?.realityProofVerification?.fingerprint,
        )
          .toBe(
            "test-reality-proof-fingerprint",
          );

        expect(
          bundle?.realityProofVerification?.expectedFingerprint,
        )
          .toBe(
            "test-reality-proof-fingerprint",
          );

        expect(
          bundle?.realityProofVerification?.reasons,
        )
          .toEqual([
            "TEST_REALITY_PROOF_VERIFIED",
          ]);
      },
    );

  },
);
