import { describe, expect, it, vi } from "vitest";

import {
  CouncilWorkContinuationExecutor,
} from "../CouncilWorkContinuationExecutor";

import type {
  CouncilBicanhRealityInspectionInvocation,
} from "../../../bicanh/consultation/reality/CouncilBicanhRealityInspectionInvocation";

import type {
  CouncilWorkContinuation,
} from "../CouncilWorkContract";

import { createTestSecurityContext } from "../../../security/context/__tests__/createTestSecurityContext";

describe("CouncilWorkContinuationExecutor operation identity", () => {
  it("forwards the stable operation ID to Reality Inspection invocation", async () => {
    const securityContext = createTestSecurityContext();
    const continuation: CouncilWorkContinuation = {
      sourceWorkId: "WORK-OPERATION-ID-001",
      sourceNextWorkId: "CHECKPOINT-OP-ID:INSPECT-REALITY",
      action: "INSPECT-REALITY",
      request: {
        securityContext,
        requester: "COUNCIL",
        workId: "WORK-OPERATION-ID-001/inspect-reality",
        objective: "Inspect the requested Reality state.",
        question: "Capture the current Reality observation.",
        checkpoint: "CHECKPOINT-OP-ID",
      },
    };
    const operationId = "b".repeat(64);
    const inspection = {
      capability: "INSPECT-REALITY",
      available: true,
      capturedAt: "2026-11-10T00:00:00.000Z",
      report: null,
    };
    const invoke = vi.fn().mockResolvedValue(inspection);
    const invocation = {
      invoke,
    } as unknown as CouncilBicanhRealityInspectionInvocation;
    const executor = new CouncilWorkContinuationExecutor(invocation);

    const result = await executor.execute(continuation, operationId);

    expect(invoke).toHaveBeenCalledWith(
      {
        requester: "COUNCIL",
        workId: "WORK-OPERATION-ID-001/inspect-reality",
        question: "Capture the current Reality observation.",
        securityContext,
      },
      operationId,
    );
    expect(result.executed).toBe(true);
    expect(result.realityInspection).toBe(inspection);
  });
});
