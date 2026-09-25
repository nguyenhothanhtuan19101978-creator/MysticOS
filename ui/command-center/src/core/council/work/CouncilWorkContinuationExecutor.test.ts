import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import type {
  CouncilBicanhRealityInspectionResponse,
} from "../../bicanh/consultation/reality/CouncilBicanhRealityInspectionContract";

import type {
  CouncilWorkContinuation,
} from "./CouncilWorkContract";

const {
  mockInspectionResponse,
  mockInvoke,
} = vi.hoisted(() => {
  const response:
    CouncilBicanhRealityInspectionResponse = {
    capability: "INSPECT-REALITY",
    available: true,
    capturedAt: "2026-09-16T00:00:00.000Z",
    report: {
      status: "PASS",
      observations: [
        "ASYNC_REALITY_INSPECTION_SENTINEL",
      ],
    } as never,
  };

  return {
    mockInspectionResponse: response,
    mockInvoke: vi.fn(
      async () => response,
    ),
  };
});

vi.mock(
  "../../bicanh/consultation/reality/CouncilBicanhRealityInspectionInvocation",
  () => ({
    councilBicanhRealityInspectionInvocation: {
      invoke: mockInvoke,
    },
  }),
);

import {
  CouncilWorkContinuationExecutor,
} from "./CouncilWorkContinuationExecutor";

describe(
  "CouncilWorkContinuationExecutor � INSPECT-REALITY",
  () => {
    it(
      "awaits the asynchronous Reality inspection response",
      async () => {
        const executor =
          new CouncilWorkContinuationExecutor();

        const continuation:
          CouncilWorkContinuation = {
          sourceWorkId:
            "MCK-ASYNC-REALITY-TEST",

          sourceNextWorkId:
            "MCK-ASYNC-REALITY-TEST:INSPECT-REALITY",

          action:
            "INSPECT-REALITY",

          request: {
            requester:
              "COUNCIL-ASYNC-REALITY-TEST",

            workId:
              "MCK-ASYNC-REALITY-TEST/inspect-reality",

            objective:
              "Verify asynchronous Reality inspection execution.",

            question:
              "Can Reality inspection be awaited correctly?",

            checkpoint:
              "MCK-ASYNC-REALITY-TEST",

            securityContext:
              {} as never,
          },
        };

        const execution =
          await executor.execute(
            continuation,
          );

        expect(
          mockInvoke,
        ).toHaveBeenCalledTimes(1);

        expect(
          execution.action,
        ).toBe("INSPECT-REALITY");

        expect(
          execution.executed,
        ).toBe(true);

        expect(
          execution.realityInspection,
        ).toEqual(
          mockInspectionResponse,
        );

        expect(
          execution.realityInspection?.available,
        ).toBe(true);
      },
    );
  },
);
