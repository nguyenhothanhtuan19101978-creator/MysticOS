import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../../test/e2e/ViteE2ERuntime";

import {
  CouncilWorkLoop,
} from "../CouncilWorkLoop";

import type {
  CouncilDailyWorkResponse,
} from "../../../bicanh/consultation/daily/CouncilDailyWorkContract";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

import {
  bootCommunication,
} from "../../../kernel/boot/bootCommunication";

import {
  councilWorkContinuationExecutor,
} from "../CouncilWorkContinuationExecutor";


function createResponse(
  nextWork: CouncilDailyWorkResponse["nextWork"],
): CouncilDailyWorkResponse {
  return {
    kind: "COUNCIL_DAILY_WORK",
    workId: "WORK-001",
    objective: "Test Council Work",
    checkpoint: "CHECKPOINT-001",
    capturedAt: new Date().toISOString(),

    authority: {
      authoritative: true,
      state: "AUTHORITATIVE",
      complete: true,
      available: true,
      reasons: [],
    },

    decisionContext: {
      kind:
        "COUNCIL_DECISION_CONTEXT",

      evidence: {
        kind:
          "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

        requester:
          "COUNCIL",

        workId:
          "WORK-001",

        objective:
          "Test Council Work",

        checkpoint:
          "CHECKPOINT-001",

        resource:
          "CHECKPOINT-001",

        assessment:
          "OBSERVED",

        severity:
          "INFO",

        question:
          "Is the current state understood?",

        decisionReady:
          true,

        realityDiagnostics: {
          runtimeRendering:
            true,

          runtimeOnline:
            true,

          runtimeHealthErrors:
            [],

          runtimeHealthWarnings:
            [],
        },

        dashboardSnapshot:
          null,

        fileEvidenceContent:
          null,

        createdAt:
          new Date().toISOString(),
      },

      realityInspection:
        null,

      realityInspectionAvailable:
        false,

      decisionReady:
        true,

      createdAt:
        new Date().toISOString(),
    },

    reality: {
      assessment: "OBSERVED",
      severity: "INFO",
      decisionReady: true,
      evidenceAvailable: true,
    },

    changes: {
      items: [],
    },

    decisions: {
      items: [],
    },

    risks: {
      items: [],
    },

    nextWork,

    evidenceContent:
      null,

    evidenceSnapshot:
      null,

    fileEvidenceContent:
      "",

    evidenceAvailable:
      true,
  };
}


describe(
  "CouncilWorkLoop",
  () => {

    beforeAll(async () => {
      await startViteE2ERuntime();
    });


    afterAll(async () => {
      await stopViteE2ERuntime();
    });


    beforeEach(
      async () => {
        await bootCommunication();
      },
    );


    it(
      "completes when Daily Work has no next work",
      async () => {

        const loop =
          new CouncilWorkLoop();

        const response =
          createResponse([]);


        vi.spyOn(
          (
            loop as unknown as {
              dailyWork: {
                invoke: (
                  request: unknown,
                ) => Promise<CouncilDailyWorkResponse>;
              };
            }
          ).dailyWork,
          "invoke",
        ).mockResolvedValue(
          response,
        );


        const result =
          await loop.invoke({
            requester:
              "COUNCIL",

            workId:
              "WORK-001",

            objective:
              "Test Council Work",

            question:
              "Is the current state understood?",

            checkpoint:
              "CHECKPOINT-001",

            maxIterations:
              3,

            securityContext:
              createTestSecurityContext(),
          });


        expect(
          result.status,
        ).toBe(
          "COMPLETED",
        );


        expect(
          result.iterations,
        ).toHaveLength(
          1,
        );


        expect(
          result.finalResponse,
        ).toBe(
          response,
        );

      },
    );


    it(
      "continues through INSPECT-REALITY",
      async () => {

        const loop =
          new CouncilWorkLoop();


        const firstResponse =
          createResponse([
            {
              id:
                "CHECKPOINT-001:INSPECT-REALITY",

              title:
                "Inspect incomplete Reality state",

              reason:
                "Evidence is available, but the canonical Reality assessment is PARTIAL.",

              priority:
                "HIGH",

              evidenceBasis: [
                "checkpoint:CHECKPOINT-001",
                "assessment:PARTIAL",
                "severity:WARNING",
                "decisionReady:false",
                "evidenceAvailable:true",
                "authority:AUTHORITATIVE",
              ],

              decisionRequired:
                false,
            },
          ]);


        const secondResponse =
          createResponse([]);


        const invoke =
          vi.fn()
            .mockResolvedValueOnce(
              firstResponse,
            )
            .mockResolvedValueOnce(
              secondResponse,
            );


        vi.spyOn(
          (
            loop as unknown as {
              dailyWork: {
                invoke: typeof invoke;
              };
            }
          ).dailyWork,
          "invoke",
        ).mockImplementation(
          invoke,
        );


        vi.spyOn(
          councilWorkContinuationExecutor,
          "execute",
        ).mockResolvedValue({
          action:
            "INSPECT-REALITY",

          executed:
            true,

          realityInspection:
            null,

          realityInspectionReport:
            null,

          evidenceWork:
            null,

          decisionContext:
            null,
        });


        const result =
          await loop.invoke({
            requester:
              "COUNCIL",

            workId:
              "WORK-001",

            objective:
              "Test Council Work",

            question:
              "Is the current state understood?",

            checkpoint:
              "CHECKPOINT-001",

            maxIterations:
              3,

            securityContext:
              createTestSecurityContext(),
          });


        expect(
          result.status,
        ).toBe(
          "COMPLETED",
        );


        expect(
          result.iterations,
        ).toHaveLength(
          2,
        );


        expect(
          result.iterations[0].continuation?.action,
        ).toBe(
          "INSPECT-REALITY",
        );


        expect(
          result.iterations[1].continuation,
        ).toBeNull();


        expect(
          invoke,
        ).toHaveBeenCalledTimes(
          2,
        );


        expect(
          invoke.mock.calls[1][0].workId,
        ).toBe(
          "WORK-001/inspect-reality",
        );


        expect(
          invoke.mock.calls[1][0].question,
        ).toContain(
          "Is the current state understood?",
        );

      },
      30000,
    );


    it(
      "blocks on an unknown continuation",
      async () => {

        const loop =
          new CouncilWorkLoop();


        const response =
          createResponse([
            {
              id:
                "CHECKPOINT-001:UNKNOWN",

              title:
                "Unknown continuation",

              reason:
                "Test",

              priority:
                "HIGH",

              evidenceBasis: [
                "checkpoint:CHECKPOINT-001",
              ],

              decisionRequired:
                false,
            },
          ]);


        vi.spyOn(
          (
            loop as unknown as {
              dailyWork: {
                invoke: (
                  request: unknown,
                ) => Promise<CouncilDailyWorkResponse>;
              };
            }
          ).dailyWork,
          "invoke",
        ).mockResolvedValue(
          response,
        );


        const result =
          await loop.invoke({
            requester:
              "COUNCIL",

            workId:
              "WORK-001",

            objective:
              "Test Council Work",

            question:
              "What should Council inspect?",

            checkpoint:
              "CHECKPOINT-001",

            maxIterations:
              3,

            securityContext:
              createTestSecurityContext(),
          });


        expect(
          result.status,
        ).toBe(
          "BLOCKED",
        );


        expect(
          result.iterations,
        ).toHaveLength(
          1,
        );


        expect(
          result.iterations[0].continuation,
        ).toBeNull();

      },
    );


    it(
      "blocks instead of creating a governance decision when continuation repeats",
      async () => {

        const loop =
          new CouncilWorkLoop();


        const response =
          createResponse([
            {
              id:
                "CHECKPOINT-001:INSPECT-REALITY",

              title:
                "Inspect incomplete Reality state",

              reason:
                "Test repeated continuation",

              priority:
                "HIGH",

              evidenceBasis: [
                "checkpoint:CHECKPOINT-001",
              ],

              decisionRequired:
                true,
            },
          ]);


        const invoke =
          vi.fn()
            .mockResolvedValue(
              response,
            );


        vi.spyOn(
          (
            loop as unknown as {
              dailyWork: {
                invoke: typeof invoke;
              };
            }
          ).dailyWork,
          "invoke",
        ).mockImplementation(
          invoke,
        );


        vi.spyOn(
          councilWorkContinuationExecutor,
          "execute",
        ).mockResolvedValue({
          action:
            "INSPECT-REALITY",

          executed:
            true,

          realityInspection:
            null,

          realityInspectionReport:
            null,

          evidenceWork:
            null,

          decisionContext:
            null,
        });


        const result =
          await loop.invoke({
            requester:
              "COUNCIL",

            workId:
              "WORK-001",

            objective:
              "Test Council Work",

            question:
              "What should Council decide?",

            checkpoint:
              "CHECKPOINT-001",

            maxIterations:
              5,

            securityContext:
              createTestSecurityContext(),
          });


        expect(
          result.status,
        ).toBe(
          "BLOCKED",
        );


        expect(
          result.iterations,
        ).toHaveLength(
          2,
        );


        expect(
          result.iterations[0].continuation?.action,
        ).toBe(
          "INSPECT-REALITY",
        );


        expect(
          result.iterations[1].continuation?.action,
        ).toBe(
          "INSPECT-REALITY",
        );


        expect(
          result,
        ).not.toHaveProperty(
          "decision",
        );


        expect(
          invoke,
        ).toHaveBeenCalledTimes(
          2,
        );

      },
      30000,
    );


    it(
      "stops at maxIterations",
      async () => {

        const loop =
          new CouncilWorkLoop();


        const firstResponse =
          createResponse([
            {
              id:
                "CHECKPOINT-001:INSPECT-REALITY",

              title:
                "Inspect incomplete Reality state",

              reason:
                "Test iteration limit",

              priority:
                "HIGH",

              evidenceBasis: [
                "checkpoint:CHECKPOINT-001",
              ],

              decisionRequired:
                false,
            },
          ]);


        const secondResponse =
          createResponse([
            {
              id:
                "CHECKPOINT-001:COMPLETE-DECISION-CONTEXT",

              title:
                "Complete decision context",

              reason:
                "Test iteration limit",

              priority:
                "HIGH",

              evidenceBasis: [
                "checkpoint:CHECKPOINT-001",
              ],

              decisionRequired:
                false,
            },
          ]);


        const invoke =
          vi.fn()
            .mockResolvedValueOnce(
              firstResponse,
            )
            .mockResolvedValueOnce(
              secondResponse,
            );


        vi.spyOn(
          (
            loop as unknown as {
              dailyWork: {
                invoke: typeof invoke;
              };
            }
          ).dailyWork,
          "invoke",
        ).mockImplementation(
          invoke,
        );


        vi.spyOn(
          councilWorkContinuationExecutor,
          "execute",
        )
          .mockImplementation(
            async (
              continuation,
            ) => {

              if (
                continuation.action ===
                  "INSPECT-REALITY"
              ) {

                return {

                  action:
                    "INSPECT-REALITY",

                  executed:
                    true,

                  realityInspection:
                    null,

                  realityInspectionReport:
                    null,

                  evidenceWork:
                    null,

                  decisionContext:
                    null,

                };

              }


              return {

                action:
                  continuation.action,

                executed:
                  true,

                realityInspection:
                  null,

                realityInspectionReport:
                  null,

                evidenceWork:
                  null,

                decisionContext:
                  {},

              };

            },
          );


        const result =
          await loop.invoke({
            requester:
              "COUNCIL",

            workId:
              "WORK-001",

            objective:
              "Test Council Work",

            question:
              "What remains to inspect?",

            checkpoint:
              "CHECKPOINT-001",

            resource:
              "integration-test",

            maxIterations:
              2,

            securityContext:
              createTestSecurityContext(),
          });


        expect(
          result.status,
        ).toBe(
          "MAX_ITERATIONS",
        );


        expect(
          result.iterations,
        ).toHaveLength(
          2,
        );


        expect(
          invoke,
        ).toHaveBeenCalledTimes(
          2,
        );

      },
    );

  },
);
