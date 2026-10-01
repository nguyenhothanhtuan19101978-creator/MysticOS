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
  COUNCIL_AUTONOMOUS_EVIDENCE_WORK_QUERY,
} from "../CouncilConsultationChannelContract";

import {
  createCouncilConsultationTestSecurityContext,
} from "./CouncilConsultationSecurityTestContext";

import type {
  CouncilAutonomousEvidenceWorkChannelResponse,
} from "../CouncilConsultationChannelContract";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

describe(
  "MCK-BI-CANH-CONSULTATION-015.6 � Council Autonomous Evidence Work Result Channel",
  () => {

    it(
      "routes autonomous evidence work through the live Council ? B� C?nh consultation channel",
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
            CouncilAutonomousEvidenceWorkChannelResponse
          >({

            name:
              COUNCIL_AUTONOMOUS_EVIDENCE_WORK_QUERY,

            payload: {

              requester:
                "COUNCIL",

              workId:
                "MCK-015.6-WORK-001",

              objective:
                "Verify autonomous evidence work result",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-015.6",

              question:
                "Dashboard hi?n t?i c� tr?ng th�i g�?",

              securityContext,

            },

          });


        expect(result)
          .toBeDefined();

        expect(result.work)
          .toBeDefined();


        expect(result.work.kind)
          .toBe(
            "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK",
          );


        expect(result.work.workId)
          .toBe(
            "MCK-015.6-WORK-001",
          );


        expect(result.work.objective)
          .toBe(
            "Verify autonomous evidence work result",
          );


        expect(result.work.checkpoint)
          .toBe(
            "MCK-BI-CANH-CONSULTATION-015.6",
          );


        expect(result.work.decisionContext)
          .toBeDefined();


        expect(result.work.workingMemoryEntry)
          .toBeDefined();


        expect(result.work.lifecycle)
          .toBeDefined();


        expect(result.work.lifecycle.status)
          .toBe(
            "COMPLETED",
          );


        expect(result.work.createdAt)
          .toBeDefined();


        expect(result.work.summary)
          .toBeDefined();


        expect(result.security)
          .toBeDefined();


        expect(result.security.allowed)
          .toBe(true);


        console.log(
          "=== COUNCIL AUTONOMOUS EVIDENCE WORK RESULT ===",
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
      "denies autonomous evidence work when the security boundary rejects the request",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);
        const channel =
          new CouncilConsultationChannel();

        channel.register();

        const deniedContext =
          createCouncilConsultationTestSecurityContext([]);


        await expect(
          channel.requestAutonomousEvidenceWork({

            requester:
              "COUNCIL",

            workId:
              "MCK-015.6-WORK-DENIED",

            objective:
              "Denied autonomous evidence work",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-015.6-DENIED",

            question:
              "Should this be denied?",

            securityContext:
              deniedContext,

          }),
        )
          .rejects
          .toThrow(
            "Council autonomous evidence work denied by security boundary",
          );

      },
    );

  },
);
