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
  CouncilWorkContinuationExecutor,
} from "../CouncilWorkContinuationExecutor";

import type {
  CouncilContinuationOperationLedger,
} from "../CouncilContinuationOperationLedger";

import type {
  CouncilWorkContinuityRecord,
  CouncilWorkContinuityStore,
} from "../CouncilWorkContinuityContract";

import { InMemoryCouncilWorkCheckpointStore } from "../InMemoryCouncilWorkCheckpointStore";

import {
  CouncilDailyWorkInvocation,
} from "../../../bicanh/consultation/daily/CouncilDailyWorkInvocation";

function createResponse(
  nextWork: CouncilDailyWorkResponse["nextWork"],
  resource = "CHECKPOINT-001",
  checkpoint = "CHECKPOINT-001",
): CouncilDailyWorkResponse {
  return {
    kind: "COUNCIL_DAILY_WORK",
    workId: "WORK-001",
    objective: "Test Council Work",
    checkpoint,
    capturedAt: new Date().toISOString(),

    authority: {
      authoritative: true,
      state: "AUTHORITATIVE",
      complete: true,
      available: true,
      reasons: ["BICANH_EVIDENCE_AUTHORITATIVE"],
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

        checkpoint,

        resource,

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
    void _workId;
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

        return createResponse([]);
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

      return createResponse([
  {
    id: "CHECKPOINT-002:INSPECT-REALITY",
    title: "Inspect Reality",
    reason: "Reality inspection is required.",
    priority: "HIGH",
    evidenceBasis: [],
    decisionRequired: true,
  },
], undefined, "CHECKPOINT-002");
    })
    .mockImplementationOnce(async () => {
      events.push("daily-work:1");

      return createResponse([], undefined, "CHECKPOINT-002");
    });

  vi.spyOn(
  councilWorkContinuationExecutor,
  "execute",
).mockResolvedValueOnce({
  executed: true,
  action: "INSPECT-REALITY",
  realityInspection: undefined,
  realityInspectionReport: null,
  evidenceWork: null,
  decisionContext: null,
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
  .mockResolvedValueOnce(
    createResponse([], undefined, "CHECKPOINT-003"),
  );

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

  const savedRecords: CouncilWorkContinuityRecord[] = [];

  continuityStore.save = vi.fn(
    async (record) => {
      savedRecords.push(record);
    },
  );

  const dailyWork =
    new CouncilDailyWorkInvocation();

 vi.spyOn(dailyWork, "invoke")
  .mockResolvedValue(
    createResponse([
      {
        id: "CHECKPOINT-004:INSPECT-REALITY",
        title: "Inspect Reality",
        reason: "Reality inspection is required.",
        priority: "HIGH",
        evidenceBasis: [],
        decisionRequired: true,
      },
    ], undefined, "CHECKPOINT-004"),
  );

  vi.spyOn(
    councilWorkContinuationExecutor,
    "execute",
  ).mockResolvedValueOnce({
  executed: true,
  action: "INSPECT-REALITY",
  realityInspection: undefined,
  realityInspectionReport: null,
  evidenceWork: null,
  decisionContext: null,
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

  expect(savedRecords).toHaveLength(2);
  expect(savedRecords[0].workId).toBe(
    "WORK-CONTINUITY-004",
  );
  expect(savedRecords[0].request.workId).toBe(
    "WORK-CONTINUITY-004",
  );
  expect(savedRecords[1].workId).toBe(
    "WORK-CONTINUITY-004/inspect-reality",
  );
  expect(savedRecords[1].request.workId).toBe(
    "WORK-CONTINUITY-004/inspect-reality",
  );
});
it("preserves continuity when work is blocked", async () => {
  const continuityStore =
    new RecordingContinuityStore();

  const dailyWork =
    new CouncilDailyWorkInvocation();

  vi.spyOn(dailyWork, "invoke")
  .mockResolvedValue(
    createResponse([
      {
        id: "CHECKPOINT-005:UNKNOWN-ACTION",
        title: "Unknown action",
        reason: "Test unknown continuation action.",
        priority: "LOW",
        evidenceBasis: [],
        decisionRequired: false,
      },
    ], undefined, "CHECKPOINT-005"),
  );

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
    .mockResolvedValue(createResponse([], "RESOURCE-006", "CHECKPOINT-006"));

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
    realityInspection: null,
  });
  expect(savedRecords[0].request).not.toHaveProperty("securityContext");

  expect(savedRecords[0].updatedAt).toEqual(
    expect.any(String),
  );
});

it("captures an authoritative Daily Work result as a security-sanitized checkpoint", async () => {
  const checkpointStore = new InMemoryCouncilWorkCheckpointStore();
  const continuityStore = new RecordingContinuityStore();
  const dailyWork = new CouncilDailyWorkInvocation();

  vi.spyOn(dailyWork, "invoke").mockResolvedValue(createResponse([]));

  const loop = new CouncilWorkLoop(
    dailyWork,
    continuityStore,
    undefined,
    checkpointStore,
  );

  const result = await loop.invoke({
    requester: "COUNCIL",
    workId: "WORK-001",
    objective: "Test Council Work",
    question: "Is the current state understood?",
    checkpoint: "CHECKPOINT-001",
    resource: "CHECKPOINT-001",
    securityContext: createTestSecurityContext(),
  });

  expect(result.status).toBe("COMPLETED");

  const saved = await checkpointStore.loadActive();
  expect(saved).not.toBeNull();
  expect(saved?.schemaVersion).toBe(1);
  expect(saved?.phase).toBe("COMPLETED");
  expect(saved?.request.workId).toBe("WORK-001");
  expect(saved?.request).not.toHaveProperty("securityContext");
  expect(saved?.result?.authority.authoritative).toBe(true);
  expect(saved?.result?.authority.complete).toBe(true);
  expect(saved?.result?.evidenceProvenance.resource).toBe("CHECKPOINT-001");
  expect(saved?.result?.checkpoint).toBe("CHECKPOINT-001");
  expect(saved?.result?.nextWork).toEqual([]);
});

it("does not persist raw Reality inspection in the continuation continuity record", async () => {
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
    .mockImplementation(async () => {
      invocationCount += 1;

      if (invocationCount === 1) {
        return createResponse(
          [
            {
              id: "CHECKPOINT-007:INSPECT-REALITY",
              title: "Inspect Reality",
              reason: "Reality inspection is required.",
              priority: "HIGH",
              evidenceBasis: [],
              decisionRequired: true,
            },
          ],
          "RESOURCE-007",
          "CHECKPOINT-007",
        );
      }

      return createResponse([], "RESOURCE-007", "CHECKPOINT-007");
    });

  vi.spyOn(
    councilWorkContinuationExecutor,
    "execute",
  ).mockResolvedValue({
  executed: true,
  action: "INSPECT-REALITY",
  realityInspection: undefined,
  realityInspectionReport: null,
  evidenceWork: null,
  decisionContext: null,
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
  ).toBeNull();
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
          ], "integration-test");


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
          ], "integration-test");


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


  it("records a continuation operation attempt and forwards its stable operation ID", async () => {
    const continuityStore = new RecordingContinuityStore();
    const dailyWork = new CouncilDailyWorkInvocation();

    vi.spyOn(dailyWork, "invoke")
      .mockResolvedValueOnce(
        createResponse(
          [
            {
              id: "CHECKPOINT-OP-ID:INSPECT-REALITY",
              title: "Inspect Reality",
              reason: "Reality inspection is required.",
              priority: "HIGH",
              evidenceBasis: [],
              decisionRequired: true,
            },
          ],
          undefined,
          "CHECKPOINT-OP-ID",
        ),
      )
      .mockResolvedValueOnce(
        createResponse([], undefined, "CHECKPOINT-OP-ID"),
      );

    const operationId = "a".repeat(64);
    const execute = vi.fn().mockResolvedValue({
      executed: true,
      action: "INSPECT-REALITY",
      realityInspection: null,
      realityInspectionReport: null,
      evidenceWork: null,
      decisionContext: null,
    });
    const recordAttempt = vi.fn().mockResolvedValue({
      operationId,
      attemptCount: 1,
      replayDetected: false,
    });

    const continuationExecutor = {
      execute,
    } as unknown as CouncilWorkContinuationExecutor;
    const operationLedger = {
      recordAttempt,
    } as unknown as CouncilContinuationOperationLedger;

    const loop = new CouncilWorkLoop(
      dailyWork,
      continuityStore,
      continuationExecutor,
      undefined,
      operationLedger,
    );

    await loop.invoke({
      requester: "test",
      workId: "WORK-OPERATION-ID-001",
      objective: "Verify continuation operation identity",
      question: "Does the loop forward the durable operation ID?",
      checkpoint: "CHECKPOINT-OP-ID",
      securityContext: {} as never,
      maxIterations: 2,
    });

    expect(recordAttempt).toHaveBeenCalledTimes(1);
    expect(recordAttempt).toHaveBeenCalledWith(
      expect.objectContaining({
        rootWorkId: "WORK-OPERATION-ID-001",
        action: "INSPECT-REALITY",
      }),
    );
    expect(execute).toHaveBeenCalledTimes(1);
    expect(execute.mock.calls[0][1]).toBe(operationId);
  });

  },
);
