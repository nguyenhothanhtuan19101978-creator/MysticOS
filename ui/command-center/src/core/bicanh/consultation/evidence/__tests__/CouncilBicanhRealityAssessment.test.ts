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


import type {
  CouncilBicanhRealityAssessmentResponse,
} from "../CouncilBicanhRealityAssessmentContract";


describe(
  "MCK-BI-CANH-CONSULTATION-014.1 — Council Reality Assessment Gateway",
  () => {

    it(
      "Council receives filtered Reality Assessment from Bí Cảnh",
      async () => {

        await bootCommunication();


        const assessment =
          await queryBus.executeAsync<CouncilBicanhRealityAssessmentResponse>({
            name:
              "GET_BICANH_REALITY_ASSESSMENT",

            payload: {

              requester:
                "COUNCIL",

              checkpoint:
                "CURRENT",

              resource:
                "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

            },

          });


        expect(
          assessment,
        ).not.toBeNull();


        expect(
          assessment?.kind,
        ).toBe(
          "COUNCIL_BICANH_REALITY_ASSESSMENT",
        );


        expect(
          assessment?.evidence.content,
        ).toBe(true);


        expect(
          assessment?.evidence.runtime,
        ).toBe(true);


        expect(
          assessment?.evidence.manifest,
        ).toBe(true);


        expect(
          assessment?.evidence.file,
        ).toBe(true);


        expect(
          assessment?.finding,
        ).toBeTruthy();


        expect(
          assessment?.recommendation,
        ).toBeTruthy();


      },
    );

  },
);