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


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";


describe(
  "MCK-BI-CANH-AUTONOMY-001.2 — Autonomous Work Lifecycle",
  () => {

    it(
      "completes an autonomous evidence work through its lifecycle",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const result =
          await queryBus.executeAsync<
            CouncilBicanhAutonomousEvidenceWorkResponse
          >({

            name:
              "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK",

            payload: {

              workId:
                "MCK-BI-CANH-AUTONOMY-001.2-WORK-001",

              objective:
                "Verify autonomous evidence work lifecycle.",

              requester:
                "COUNCIL",

              checkpoint:
                "MCK-BI-CANH-AUTONOMY-001.2",

              question:
                "Can Council execute autonomous evidence work through a complete lifecycle?",

              securityContext:
                createTestSecurityContext(),

            },

          });


        expect(result)
          .not
          .toBeNull();


        expect(result!.lifecycle.workId)
          .toBe(
            "MCK-BI-CANH-AUTONOMY-001.2-WORK-001",
          );


        expect(result!.lifecycle.objective)
          .toBe(
            "Verify autonomous evidence work lifecycle.",
          );


        expect(result!.lifecycle.status)
          .toBe(
            "COMPLETED",
          );


        expect(result!.lifecycle.createdAt)
          .toBeTypeOf(
            "string",
          );


        expect(result!.lifecycle.startedAt)
          .toBeTypeOf(
            "string",
          );


        expect(result!.lifecycle.completedAt)
          .toBeTypeOf(
            "string",
          );


        expect(result!.lifecycle.failureReason)
          .toBeUndefined();

      },

    );

  },

);


