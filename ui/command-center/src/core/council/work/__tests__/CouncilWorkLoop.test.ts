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

import type {
  CouncilWorkContinuityRecord,
  CouncilWorkContinuityStore,
} from "../CouncilWorkContinuityContract";

import {
  CouncilDailyWorkInvocation,
} from "../../../bicanh/consultation/daily/CouncilDailyWorkInvocation";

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
class RecordingContinuityStore
  implements CouncilWorkContinuityStore
{
  readonly events: string[] = [];

  async save(
    record: CouncilWorkContinuityRecord,
  ): Promise<void> {
    this.events.push(
      `save:${record.workId}`,
    );
  }

  async load(
    _workId: string,
  ): Promise<CouncilWorkContinuityRecord | null> {
    return null;
  }

  async loadActive(): Promise<CouncilWorkContinuityRecord | null> {
    return null;
  }

  async clear(
    workId: string,
  ): Promise<void> {
    this.events.push(
      `clear:${workId}`,
    );
  }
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
it("captures the initial request before daily work starts", async () => {
  const continuityStore =
    new RecordingContinuityStore();

  const dailyWork =
    new CouncilDailyWorkInvocation();

  const invokeSpy =
    vi.spyOn(dailyWork, "invoke")
      .mockImplementation(async () => {
        continuityStore.events.push(
          "daily-work",
        );

        return {
          kind: "COUNCIL_DAILY_WORK",
          workId: "WORK-CONTINUITY-001",
          objective: "Test continuity",
          checkpoint: "CHECKPOINT-001",
          capturedAt: new Date().toISOString(),
          authority: {} as never,
          nextWork: [],
        };
      });

  const loop =
    new CouncilWorkLoop(
      dailyWork,
      continuityStore,
    );

  await loop.invoke({
    requester: "test",
    workId: "WORK-CONTINUITY-001",
    objective: "Test continuity",
    question: "Can continuity be captured?",
    checkpoint: "CHECKPOINT-001",
    securityContext: {} as never,
  });

  expect(invokeSpy).toHaveBeenCalledTimes(1);

  expect(
    continuityStore.events[0],
  ).toBe(
    "save:WORK-CONTINUITY-001",
  );

  expect(
    continuityStore.events[1],
  ).toBe(
    "daily-work",
  );
});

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
it("captures the continuation request before the next daily work starts", async () => {
  const continuityStore =
    new RecordingContinuityStore();

  const dailyWork =
    new CouncilDailyWorkInvocation();

  const events =
    continuityStore.events;

  vi.spyOn(dailyWork, "invoke")
    .mockImplementationOnce(async () => {
      events.push("daily-work:0");

      return {
        kind: "COUNCIL_DAILY_WORK",
        workId: "WORK-CONTINUITY-002",
        objective: "Test continuation continuity",
        checkpoint: "CHECKPOINT-002",
        capturedAt: new Date().toISOString(),
        authority: {} as never,
        nextWork: [
          {
            id: "CHECKPOINT-002:INSPECT-REALITY",
            label: "Inspect Reality",
          },
        ],
      };
    })
    .mockImplementationOnce(async () => {
      events.push("daily-work:1");

      return {
        kind: "COUNCIL_DAILY_WORK",
        workId: "WORK-CONTINUITY-002/inspect-reality",
        objective: "Inspect Reality",
        checkpoint: "CHECKPOINT-002",
        capturedAt: new Date().toISOString(),
        authority: {} as never,
        nextWork: [],
      };
    });

  vi.spyOn(
    councilWorkContinuationExecutor,
    "execute",
  ).mockResolvedValueOnce({
    executed: true,
    action: "INSPECT-REALITY",
    realityInspection: undefined,
  });

  const loop =
    new CouncilWorkLoop(
      dailyWork,
      continuityStore,
    );

  await loop.invoke({
    requester: "test",
    workId: "WORK-CONTINUITY-002",
    objective: "Test continuation continuity",
    question: "Can continuation be captured?",
    checkpoint: "CHECKPOINT-002",
    securityContext: {} as never,
  });

  expect(events).toEqual([
  "save:WORK-CONTINUITY-002",
  "daily-work:0",
  "save:WORK-CONTINUITY-002/inspect-reality",
  "daily-work:1",
  "clear:WORK-CONTINUITY-002/inspect-reality",
]);
});
  it("clears continuity when work completes", async () => {
  const continuityStore =
    new RecordingContinuityStore();

  const dailyWork =
    new CouncilDailyWorkInvocation();

  vi.spyOn(dailyWork, "invoke")
    .mockResolvedValueOnce({
      kind: "COUNCIL_DAILY_WORK",
      workId: "WORK-CONTINUITY-003",
      objective: "Test terminal cleanup",
      checkpoint: "CHECKPOINT-003",
      capturedAt: new Date().toISOString(),
      authority: {} as never,
      nextWork: [],
    });

  const loop =
    new CouncilWorkLoop(
      dailyWork,
      continuityStore,
    );

  await loop.invoke({
    requester: "test",
    workId: "WORK-CONTINUITY-003",
    objective: "Test terminal cleanup",
    question: "Does completion clear continuity?",
    checkpoint: "CHECKPOINT-003",
    securityContext: {} as never,
  });

  expect(
    continuityStore.events,
  ).toEqual([
    "save:WORK-CONTINUITY-003",
    "clear:WORK-CONTINUITY-003",
  ]);
});
it("preserves continuity when max iterations is reached", async () => {
  const continuityStore =
    new RecordingContinuityStore();

  const dailyWork =
    new CouncilDailyWorkInvocation();

  vi.spyOn(dailyWork, "invoke")
    .mockResolvedValue({
      kind: "COUNCIL_DAILY_WORK",
      workId: "WORK-CONTINUITY-004",
      objective: "Test max iterations",
      checkpoint: "CHECKPOINT-004",
      capturedAt: new Date().toISOString(),
      authority: {} as never,
      nextWork: [
        {
          id: "CHECKPOINT-004:INSPECT-REALITY",
          label: "Inspect Reality",
        },
      ],
    });

  vi.spyOn(
    councilWorkContinuationExecutor,
    "execute",
  ).mockResolvedValue({
    executed: true,
    action: "INSPECT-REALITY",
    realityInspection: undefined,
  });

  const loop =
    new CouncilWorkLoop(
      dailyWork,
      continuityStore,
    );

  const result = await loop.invoke({
    requester: "test",
    workId: "WORK-CONTINUITY-004",
    objective: "Test max iterations",
    question: "Does max iteration preserve continuity?",
    checkpoint: "CHECKPOINT-004",
    securityContext: {} as never,
    maxIterations: 1,
  });

  expect(result.status).toBe(
    "MAX_ITERATIONS",
  );

  expect(
    continuityStore.events,
  ).not.toContain(
    "clear:WORK-CONTINUITY-004",
  );
});
it("preserves continuity when work is blocked", async () => {
  const continuityStore =
    new RecordingContinuityStore();

  const dailyWork =
    new CouncilDailyWorkInvocation();

  vi.spyOn(dailyWork, "invoke")
    .mockResolvedValue({
      kind: "COUNCIL_DAILY_WORK",
      workId: "WORK-CONTINUITY-005",
      objective: "Test blocked work",
      checkpoint: "CHECKPOINT-005",
      capturedAt: new Date().toISOString(),
      authority: {} as never,
      nextWork: [
        {
          id: "CHECKPOINT-005:UNKNOWN-ACTION",
          label: "Unknown action",
        },
      ],
    });

  const loop =
    new CouncilWorkLoop(
      dailyWork,
      continuityStore,
    );

  const result = await loop.invoke({
    requester: "test",
    workId: "WORK-CONTINUITY-005",
    objective: "Test blocked continuity",
    question: "Does blocked work preserve continuity?",
    checkpoint: "CHECKPOINT-005",
    securityContext: {} as never,
    maxIterations: 1,
  });

  expect(result.status).toBe(
    "BLOCKED",
  );

  expect(
    continuityStore.events,
  ).not.toContain(
    "clear:WORK-CONTINUITY-005",
  );
});
it("persists the complete initial request for continuity", async () => {
  const continuityStore =
    new RecordingContinuityStore();

  const savedRecords: CouncilWorkContinuityRecord[] = [];

  continuityStore.save = vi.fn(
    async (record) => {
      savedRecords.push(record);
    },
  );

  const dailyWork =
    new CouncilDailyWorkInvocation();

  const securityContext =
    {
      scope: "REQUEST_SCOPED",
    } as never;

  const realityInspection =
    {
      assessment: "PARTIAL",
    } as never;

  vi.spyOn(dailyWork, "invoke")
    .mockResolvedValue({
      kind: "COUNCIL_DAILY_WORK",
      workId: "WORK-CONTINUITY-006",
      objective: "Persist complete request",
      checkpoint: "CHECKPOINT-006",
      capturedAt: new Date().toISOString(),
      authority: {} as never,
      nextWork: [],
    });

  const loop =
    new CouncilWorkLoop(
      dailyWork,
      continuityStore,
    );

  await loop.invoke({
    requester: "test-requester",
    workId: "WORK-CONTINUITY-006",
    objective: "Persist complete request",
    question: "Can the complete request be resumed?",
    checkpoint: "CHECKPOINT-006",
    resource: "RESOURCE-006",
    realityInspection,
    securityContext,
  });

  expect(savedRecords).toHaveLength(1);

  expect(savedRecords[0].workId).toBe(
    "WORK-CONTINUITY-006",
  );

  expect(savedRecords[0].request).toMatchObject({
    requester: "test-requester",
    workId: "WORK-CONTINUITY-006",
    objective: "Persist complete request",
    question: "Can the complete request be resumed?",
    checkpoint: "CHECKPOINT-006",
    resource: "RESOURCE-006",
    realityInspection,
    securityContext,
  });

  expect(savedRecords[0].updatedAt).toEqual(
    expect.any(String),
  );
});

it("preserves reality inspection in the continuation continuity record", async () => {
  const continuityStore =
    new RecordingContinuityStore();

  const savedRecords: CouncilWorkContinuityRecord[] = [];

  continuityStore.save = vi.fn(
    async (record) => {
      savedRecords.push(record);
    },
  );

  const dailyWork =
    new CouncilDailyWorkInvocation();

  const realityInspection =
    {
      assessment: "PARTIAL",
    } as never;

  let invocationCount = 0;

  vi.spyOn(dailyWork, "invoke")
    .mockImplementation(async (request) => {
      invocationCount += 1;

      if (invocationCount === 1) {
        return {
          kind: "COUNCIL_DAILY_WORK",
          workId: request.workId,
          objective: request.objective,
          checkpoint: request.checkpoint,
          capturedAt: new Date().toISOString(),
          authority: {} as never,
          nextWork: [
            {
              id: "CHECKPOINT-007:INSPECT-REALITY",
              label: "Inspect Reality",
            },
          ],
        };
      }

      return {
        kind: "COUNCIL_DAILY_WORK",
        workId: request.workId,
        objective: request.objective,
        checkpoint: request.checkpoint,
        capturedAt: new Date().toISOString(),
        authority: {} as never,
        nextWork: [],
      };
    });

  vi.spyOn(
    councilWorkContinuationExecutor,
    "execute",
  ).mockResolvedValue({
    executed: true,
    action: "INSPECT-REALITY",
    realityInspection,
  });

  const loop =
    new CouncilWorkLoop(
      dailyWork,
      continuityStore,
    );

  await loop.invoke({
    requester: "test-requester",
    workId: "WORK-CONTINUITY-007",
    objective: "Preserve Reality inspection",
    question: "Can Reality inspection survive continuation?",
    checkpoint: "CHECKPOINT-007",
    resource: "RESOURCE-007",
    realityInspection,
    securityContext: {} as never,
    maxIterations: 2,
  });

  expect(savedRecords).toHaveLength(2);

  expect(savedRecords[1].workId).toBe(
    "WORK-CONTINUITY-007/inspect-reality",
  );

  expect(
    savedRecords[1].request.realityInspection,
  ).toEqual(realityInspection);
});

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
