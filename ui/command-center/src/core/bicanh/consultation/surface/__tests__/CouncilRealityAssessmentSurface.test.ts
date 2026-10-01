import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import {
  describe,
  expect,
  it,
} from "vitest";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


import {
  CouncilRealityAssessmentSurface,
} from "../CouncilRealityAssessmentSurface";

import {
  createCouncilConsultationTestSecurityContext,
} from "../../channel/__tests__/CouncilConsultationSecurityTestContext";
describe(
  "MCK-BI-CANH-CONSULTATION-014.2 — Council Reality Assessment Surface",
  () => {

    it(
      "exposes Bí Cảnh Reality Assessment through a stable surface",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const surface =
          new CouncilRealityAssessmentSurface();


        const state =

  await surface.get({
    requester: "COUNCIL",
    checkpoint: "CURRENT",
    resource:
      "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
    securityContext: createCouncilConsultationTestSecurityContext(),
  });


        expect(
          state.status,
        ).toBe(
          "READY",
        );


        expect(
          state.assessment,
        ).not.toBeNull();


        expect(
          state.assessment?.kind,
        ).toBe(
          "COUNCIL_BICANH_REALITY_ASSESSMENT",
        );


        expect(
          state.assessment?.finding,
        ).toBeTruthy();


        expect(
          state.assessment?.recommendation,
        ).toBeTruthy();


      },
    );

  },
);

