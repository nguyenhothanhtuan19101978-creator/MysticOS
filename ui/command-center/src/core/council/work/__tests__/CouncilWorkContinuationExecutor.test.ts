import {
  describe,
  expect,
  it,
} from "vitest";

import {
  councilWorkContinuationExecutor,
} from "../CouncilWorkContinuationExecutor";

import type {
  CouncilWorkContinuation,
} from "../CouncilWorkContract";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

describe(
  "CouncilWorkContinuationExecutor",
  () => {

    it(
      "executes INSPECT-REALITY through the consultation boundary",
      () => {

        const continuation:
          CouncilWorkContinuation = {

          sourceWorkId:
            "MCK-BI-CANH-COUNCIL-WORK-001",

          sourceNextWorkId:
            "MCK-BI-CANH-CONSULTATION-014.5:INSPECT-REALITY",

          action:
            "INSPECT-REALITY",

          request: {
            securityContext:
  createTestSecurityContext(),

            requester:
              "COUNCIL",

            workId:
              "MCK-BI-CANH-COUNCIL-WORK-001/inspect-reality",

            objective:
              "Inspect the incomplete Reality state identified by Council Work.",

            question:
              "Inspect the incomplete Reality state identified by Council Work for the Council question.",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-014.5",

          },

        };

        const result =
          councilWorkContinuationExecutor
            .execute(
              continuation,
            );

        expect(
          result.action,
        ).toBe(
          "INSPECT-REALITY",
        );

        expect(
          result.executed,
        ).toBe(
          true,
        );

        expect(
          result.realityInspection,
        ).not.toBeNull();

        expect(
          result.realityInspection
            ?.capability,
        ).toBe(
          "INSPECT-REALITY",
        );

        expect(
          result.realityInspection
            ?.available,
        ).toBe(
          true,
        );

        expect(
          result.realityInspection
            ?.report,
        ).not.toBeNull();

      },
    );

  },
);


