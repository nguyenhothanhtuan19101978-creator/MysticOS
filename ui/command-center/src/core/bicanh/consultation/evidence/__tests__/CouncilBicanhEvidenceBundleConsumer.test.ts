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
  CouncilBicanhEvidenceBundleConsumer,
} from "../CouncilBicanhEvidenceBundleConsumer";


import type {
  CouncilBicanhEvidenceBundle,
} from "../../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


describe(
  "MCK-BI-CANH-CONSULTATION — Council Evidence Bundle Consumer",
  () => {

    it(
      "Council can receive and consume an Evidence Bundle directly from Bí Cảnh",
      async () => {

        await bootCommunication();


        const bundle =
          await queryBus.executeAsync<CouncilBicanhEvidenceBundle>({
            name:
              "GET_EVIDENCE_BUNDLE",

            payload: {

              requester:
                "COUNCIL",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-EVIDENCE-BUNDLE",

              resource:
                "http://localhost:5174/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

            },

          });


        expect(
          bundle,
        )
          .toBeDefined();


        expect(
          bundle,
        )
          .not
          .toBeNull();


        if (!bundle) {

          throw new Error(
            "Council did not receive Evidence Bundle from Bí Cảnh",
          );

        }


        expect(
          bundle.content,
        )
          .toBeDefined();


        expect(
          bundle.runtime,
        )
          .toBeDefined();


        expect(
          bundle.fileEvidence,
        )
          .toBeDefined();


        expect(
          bundle.manifest,
        )
          .toBeDefined();


        const consumer =
          new CouncilBicanhEvidenceBundleConsumer();


        const result =
          consumer.consume(
            bundle,
          );


        expect(
          result,
        )
          .toBeDefined();


        expect(
  result.kind,
).toBe(
  "COUNCIL_BICANH_EVIDENCE_BUNDLE_REVIEW",
);


        expect(
          result.accepted,
        )
          .toBe(
            true,
          );

      },
    );

  },
);