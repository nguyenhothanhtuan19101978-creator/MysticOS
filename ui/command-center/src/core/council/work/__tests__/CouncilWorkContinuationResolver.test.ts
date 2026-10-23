import {
  describe,
  expect,
  it,
} from "vitest";


import {
  councilWorkContinuationResolver,
} from "../CouncilWorkContinuationResolver";


import type {
  CouncilDailyWorkNextItem,
  CouncilDailyWorkRequest,
} from "../../../bicanh/consultation/daily/CouncilDailyWorkContract";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";
describe(
  "Council Work Continuation Resolver",
  () => {


    const request:
      CouncilDailyWorkRequest = {
      securityContext:
  createTestSecurityContext(),
      requester:
        "COUNCIL",

      workId:
        "MCK-BI-CANH-CONSULTATION-016.1",

      objective:
        "Council th?c s? s? d?ng B� C?nh trong c�ng vi?c h?ng ng�y.",

      question:
        "B� C?nh hi?n t?i cung c?p b?ng ch?ng g� cho c�ng vi?c h?ng ng�y c?a H?i d?ng?",

      checkpoint:
        "MCK-BI-CANH-CONSULTATION-016.1",

    };


    it(
      "resolves INSPECT-REALITY without executing it",
      () => {

        const nextWork:
          CouncilDailyWorkNextItem = {

          id:
            "MCK-BI-CANH-CONSULTATION-016.1:INSPECT-REALITY",

          title:
            "Inspect incomplete Reality state",

          reason:
            "Evidence is available, but Reality is PARTIAL.",

          priority:
            "HIGH",

          evidenceBasis:
            [],

          decisionRequired:
            false,

        };


        const result =
          councilWorkContinuationResolver.resolve(
            request,
            nextWork,
          );


        expect(
          result,
        ).not.toBeNull();


        expect(
          result?.action,
        ).toBe(
          "INSPECT-REALITY",
        );


        expect(
          result?.request.workId,
        ).toBe(
          "MCK-BI-CANH-CONSULTATION-016.1/inspect-reality",
        );


        expect(
          result?.request.checkpoint,
        ).toBe(
          request.checkpoint,
        );


        expect(
          result?.request.question,
        ).toContain(
          request.question,
        );

      },
    );


    it(
      "rejects unknown continuation ids",
      () => {

        const nextWork:
          CouncilDailyWorkNextItem = {

          id:
            "MCK-UNKNOWN",

          title:
            "Unknown",

          reason:
            "Unknown",

          priority:
            "LOW",

          evidenceBasis:
            [],

          decisionRequired:
            false,

        };


        expect(
          councilWorkContinuationResolver.resolve(
            request,
            nextWork,
          ),
        ).toBeNull();

      },
    );


    it(
      "never converts decisionRequired into a governance decision",
      () => {

        const nextWork:
          CouncilDailyWorkNextItem = {

          id:
            "MCK-BI-CANH-CONSULTATION-016.1:COMPLETE-DECISION-CONTEXT",

          title:
            "Complete decision context",

          reason:
            "Decision context is incomplete.",

          priority:
            "HIGH",

          evidenceBasis:
            [],

          decisionRequired:
            true,

        };


        const result =
          councilWorkContinuationResolver.resolve(
            request,
            nextWork,
          );


        expect(
          result?.action,
        ).toBe(
          "COMPLETE-DECISION-CONTEXT",
        );

        expect(
          result,
        ).not.toHaveProperty(
          "decision",
        );

      },
    );

  },
);

