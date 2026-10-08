import {
  describe,
  expect,
  it,
} from "vitest";


import {
  councilEvidenceAuthorityEvaluator,
} from "../CouncilEvidenceAuthorityEvaluator";


import type {
  CouncilBicanhEvidenceBundle,
} from "../../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


const createBundle = (
  overrides:
    Partial<CouncilBicanhEvidenceBundle> = {},
):
  CouncilBicanhEvidenceBundle =>
{

  return {

    kind:
      "COUNCIL_BICANH_EVIDENCE_BUNDLE",

    checkpoint:
      "MCK-BI-CANH-CONSULTATION-018",

    resource:
      "MCK-BI-CANH-CONSULTATION-018",

    available:
      true,

    capturedAt:
      new Date().toISOString(),

    content:
      {
        available:
          true,
      } as CouncilBicanhEvidenceBundle["content"],

    runtime:
      {
        available:
          true,
      } as CouncilBicanhEvidenceBundle["runtime"],

    fileEvidence:
      {
        available:
          true,
      } as CouncilBicanhEvidenceBundle["fileEvidence"],

    realityProofVerification:
      null,

    manifest:
      {
        kind:
          "COUNCIL_BICANH_EVIDENCE_MANIFEST",

        checkpoint:
          "MCK-BI-CANH-CONSULTATION-018",

        capturedAt:
          new Date().toISOString(),

        sources:
          [
            "BICANH_CONTENT",
            "BICANH_RUNTIME",
            "BICANH_FILE_EVIDENCE",
          ],

        capabilities:
          [
            "GET_CONTENT",
            "GET_RUNTIME",
            "GET_FILE_EVIDENCE",
          ],

        complete:
          true,

      },

    ...overrides,

  };

};


describe(
  "MCK-BI-CANH-CONSULTATION-018 â€” Council Evidence Authority Evaluator",
  () => {


    it(
      "rejects missing evidence",
      () => {

        const result =
          councilEvidenceAuthorityEvaluator.evaluate(
            null,
          );


        expect(
          result.state,
        )
          .toBe(
            "UNAVAILABLE",
          );


        expect(
          result.authoritative,
        )
          .toBe(
            false,
          );


        expect(
          result.complete,
        )
          .toBe(
            false,
          );

      },
    );


    it(
      "rejects incomplete evidence",
      () => {

        const result =
          councilEvidenceAuthorityEvaluator.evaluate(
            createBundle({
              available:
                false,
            }),
          );


        expect(
          result.authoritative,
        )
          .toBe(
            false,
          );


        expect(
          result.complete,
        )
          .toBe(
            false,
          );

      },
    );


    it(
      "rejects bundle without file evidence",
      () => {

        const bundle =
          createBundle({
            fileEvidence:
              {
                available:
                  false,
              } as CouncilBicanhEvidenceBundle["fileEvidence"],

            manifest:
              {
                ...createBundle().manifest,

                complete:
                  false,
              },
          });


        const result =
          councilEvidenceAuthorityEvaluator.evaluate(
            bundle,
          );


        expect(
          result.state,
        )
          .toBe(
            "INCOMPLETE",
          );


        expect(
          result.authoritative,
        )
          .toBe(
            false,
          );


        expect(
          result.reasons,
        )
          .toContain(
            "BICANH_FILE_EVIDENCE_UNAVAILABLE",
          );

      },
    );
    it(
  "rejects evidence when Reality Proof verification is rejected",
  () => {
    const result =
      councilEvidenceAuthorityEvaluator.evaluate(
        createBundle({
          realityProofVerification: {
            kind:
              "DURABLE_REALITY_PROOF_VERIFICATION",

            verified:
              false,

            integrityValid:
              false,

            proofValid:
              false,

            fingerprint:
              "actual-fingerprint",

            expectedFingerprint:
              "expected-fingerprint",

            reasons:
              [
                "INTEGRITY_INVALID",
                "PROOF_INVALID",
                "REALITY_PROOF_REJECTED",
              ],

            verifiedAt:
              new Date().toISOString(),
          } as CouncilBicanhEvidenceBundle["realityProofVerification"],
        }),
      );

    expect(
      result.state,
    )
      .toBe(
        "INCOMPLETE",
      );

    expect(
      result.authoritative,
    )
      .toBe(
        false,
      );

    expect(
      result.complete,
    )
      .toBe(
        false,
      );

    expect(
      result.available,
    )
      .toBe(
        true,
      );

    expect(
      result.reasons,
    )
      .toContain(
        "BICANH_REALITY_PROOF_REJECTED",
      );
  },
);

    it(
      "accepts complete BÃ­ Cáº£nh evidence as authoritative",
      () => {

        const result =
          councilEvidenceAuthorityEvaluator.evaluate(
            createBundle(),
          );


        expect(
          result.state,
        )
          .toBe(
            "AUTHORITATIVE",
          );


        expect(
          result.authoritative,
        )
          .toBe(
            true,
          );


        expect(
          result.complete,
        )
          .toBe(
            true,
          );


        expect(
          result.available,
        )
          .toBe(
            true,
          );

      },
    );


  },
);
