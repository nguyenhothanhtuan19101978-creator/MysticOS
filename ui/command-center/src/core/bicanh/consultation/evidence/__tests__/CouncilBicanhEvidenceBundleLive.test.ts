import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import {
  describe,
  expect,
  it,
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


describe(
  "MCK-BI-CANH-CONSULTATION-013.3 â€” Council Live Evidence Bundle",
  () => {

    it(
      "Council requests live evidence bundle through BÃ­ Cáº£nh communication",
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
          queryBus.executeAsync<CouncilBicanhEvidenceBundle>({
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

  },
);


