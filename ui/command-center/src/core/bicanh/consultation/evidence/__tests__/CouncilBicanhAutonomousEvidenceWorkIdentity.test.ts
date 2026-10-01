import {
  describe,
  expect,
  it,
} from "vitest";

import {
  queryBus,
} from "../../../../communication";


import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import type {
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "../CouncilBicanhAutonomousEvidenceWorkContract";




import type {
  CouncilBicanhAutonomousEvidenceWorkProvenance,
} from "../CouncilBicanhAutonomousEvidenceWorkProvenanceContract";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";


describe(
  "MCK-BI-CANH-AUTONOMY-001.1 — Autonomous Work Identity & Objective",
  () => {

    it(
      "preserves work identity and objective through autonomous work and provenance",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const workId =
          "MCK-BI-CANH-AUTONOMY-001.1-WORK-001";


        const objective =
          "Verify that Council can autonomously retrieve and establish live Bí Cảnh evidence without manual content extraction.";


        const request = {

          workId,

          objective,

          requester:
            "COUNCIL",

          checkpoint:
            "MCK-BI-CANH-AUTONOMY-001.1",

          question:
            "Can Council retrieve the current Bí Cảnh evidence autonomously?",

          securityContext:
            createTestSecurityContext(),

        };


        const work =
          await queryBus.executeAsync<
            CouncilBicanhAutonomousEvidenceWorkResponse
          >({

            name:
              "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK",

            payload:
              request,

          });


        expect(work)
          .not
          .toBeNull();


        expect(work!.workId)
          .toBe(workId);


        expect(work!.objective)
          .toBe(objective);


        const provenance =
          await queryBus.executeAsync<
            CouncilBicanhAutonomousEvidenceWorkProvenance
          >({

            name:
              "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE",

            payload:
              request,

          });


        expect(provenance)
          .not
          .toBeNull();


        expect(provenance!.workId)
          .toBe(workId);


        expect(provenance!.objective)
          .toBe(objective);

      },

    );

  },

);



