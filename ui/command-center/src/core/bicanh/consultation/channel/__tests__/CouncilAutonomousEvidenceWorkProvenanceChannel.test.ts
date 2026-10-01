import {
  describe,
  expect,
  it,
} from "vitest";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  queryBus,
} from "../../../../communication";

import {
  CouncilConsultationChannel,
} from "../CouncilConsultationChannel";

import {
  COUNCIL_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE_QUERY,
} from "../CouncilConsultationChannelContract";

import {
  createCouncilConsultationTestSecurityContext,
} from "./CouncilConsultationSecurityTestContext";

import type {
  CouncilAutonomousEvidenceWorkProvenanceChannelResponse,
} from "../CouncilConsultationChannelContract";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

describe(
  "MCK-BI-CANH-CONSULTATION-015.5 — Council Autonomous Evidence Work Provenance Channel",
  () => {

    it(
      "routes provenance through the live Council → Bí Cảnh consultation channel",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);

        const channel =
          new CouncilConsultationChannel();

        channel.register();

        const securityContext =
          createCouncilConsultationTestSecurityContext();

        const result =
          await queryBus.executeAsync<
            CouncilAutonomousEvidenceWorkProvenanceChannelResponse
          >({

            name:
              COUNCIL_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE_QUERY,

            payload: {

              requester:
                "COUNCIL",

              workId:
                "MCK-015.5-PROVENANCE-001",

              objective:
                "Verify autonomous evidence provenance",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-015.5",

              question:
                "Dashboard hiện tại có trạng thái gì?",

              securityContext,

            },

          });


        expect(result)
          .toBeDefined();


        expect(result.provenance)
          .toBeDefined();


        expect(result.provenance.kind)
          .toBe(
            "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE",
          );


        expect(result.provenance.workId)
          .toBe(
            "MCK-015.5-PROVENANCE-001",
          );


        expect(result.provenance.objective)
          .toBe(
            "Verify autonomous evidence provenance",
          );


        expect(result.provenance.checkpoint)
          .toBe(
            "MCK-BI-CANH-CONSULTATION-015.5",
          );


        expect(result.provenance.requester)
          .toBe(
            "COUNCIL",
          );


        expect(result.provenance.question)
          .toBe(
            "Dashboard hiện tại có trạng thái gì?",
          );


        expect(result.provenance.sources)
          .toContain(
            "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK",
          );


        expect(result.provenance.sources)
          .toContain(
            "GET_BICANH_EVIDENCE_DECISION_CONTEXT",
          );


        expect(result.provenance.sources)
          .toContain(
            "GET_EVIDENCE_BUNDLE",
          );


        expect(result.security)
          .toBeDefined();


        expect(result.security.allowed)
          .toBe(true);


        console.log(
          "=== COUNCIL AUTONOMOUS EVIDENCE WORK PROVENANCE ===",
        );


        console.log(
          JSON.stringify(
            result,
            null,
            2,
          ),
        );

      },
    );


    it(
      "denies provenance when the security boundary rejects the request",
      async () => {

        await bootCommunication();

        const channel =
          new CouncilConsultationChannel();

        channel.register();

        const deniedContext =
  createCouncilConsultationTestSecurityContext([]);

        await expect(
          channel.requestAutonomousEvidenceWorkProvenance({

            requester:
              "COUNCIL",

            workId:
              "MCK-015.5-PROVENANCE-DENIED",

            objective:
              "Denied provenance",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-015.5-DENIED",

            question:
              "Should this be denied?",

            securityContext:
              deniedContext,

          }),
        )
          .rejects
          .toThrow(
            "Council autonomous evidence work provenance denied by security boundary",
          );

      },
    );

  },
);
