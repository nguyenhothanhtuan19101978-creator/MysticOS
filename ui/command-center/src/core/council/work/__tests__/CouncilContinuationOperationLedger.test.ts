import { describe, expect, it } from "vitest";
import {
  InMemoryCouncilContinuationOperationLedger,
  type CouncilContinuationOperationInput,
} from "../CouncilContinuationOperationLedger";

const baseInput: CouncilContinuationOperationInput = {
  rootWorkId: "root-work-001",
  sourceWorkId: "source-work-001",
  checkpoint: "checkpoint-001",
  sourceNextWorkId: "next-work-001:INSPECT-REALITY",
  action: "INSPECT-REALITY",
  requestFingerprint: JSON.stringify([
    "root-work-001/inspect-reality",
    "checkpoint-001",
    "Inspect the incomplete state",
    "Capture a current observation",
    "https://example.invalid/resource",
  ]),
};

describe("CouncilContinuationOperationLedger", () => {
  it("derives a stable operation identity and detects replay without suppressing attempts", async () => {
    const ledger = new InMemoryCouncilContinuationOperationLedger();

    const first = await ledger.recordAttempt(baseInput);
    const replay = await ledger.recordAttempt(baseInput);

    expect(first.operationId).toMatch(/^[a-f0-9]{64}$/);
    expect(replay.operationId).toBe(first.operationId);
    expect(first).toMatchObject({
      attemptCount: 1,
      replayDetected: false,
    });
    expect(replay).toMatchObject({
      attemptCount: 2,
      replayDetected: true,
    });
  });

  it("changes operation identity when immutable continuation provenance changes", async () => {
    const ledger = new InMemoryCouncilContinuationOperationLedger();

    const original = await ledger.recordAttempt(baseInput);
    const changedNextWork = await ledger.recordAttempt({
      ...baseInput,
      sourceNextWorkId: "next-work-002:INSPECT-REALITY",
    });
    const changedRequest = await ledger.recordAttempt({
      ...baseInput,
      requestFingerprint: baseInput.requestFingerprint + ":changed",
    });

    expect(changedNextWork.operationId).not.toBe(original.operationId);
    expect(changedRequest.operationId).not.toBe(original.operationId);
    expect(changedNextWork.replayDetected).toBe(false);
    expect(changedRequest.replayDetected).toBe(false);
  });

  it("rejects incomplete provenance before recording an attempt", async () => {
    const ledger = new InMemoryCouncilContinuationOperationLedger();

    await expect(ledger.recordAttempt({
      ...baseInput,
      sourceNextWorkId: " ",
    })).rejects.toThrow("sourceNextWorkId is required");
  });
});
