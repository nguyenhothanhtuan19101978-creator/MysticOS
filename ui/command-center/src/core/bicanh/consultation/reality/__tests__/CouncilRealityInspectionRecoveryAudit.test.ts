import { describe, expect, it } from "vitest";

import {
  COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
  CouncilRealityInspectionRecoveryAudit,
  type CouncilRealityRecoveryAuditEvent,
} from "../CouncilRealityInspectionRecoveryAudit";

const operationId = "a".repeat(64);

function createHarness(authorized = true) {
  const events: CouncilRealityRecoveryAuditEvent[] = [];
  const audit = new CouncilRealityInspectionRecoveryAudit(
    {
      hasCapability: async (_operator, capability) =>
        authorized && capability === COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
    },
    {
      getLatestEventHash: async () => events.length ? events[events.length - 1]!.eventHash : null,
      append: async (event) => { events.push(event); },
    },
    () => new Date("2026-11-08T10:00:00.000Z"),
    () => "recovery-event-001",
  );
  return { audit, events };
}

describe("CouncilRealityInspectionRecoveryAudit", () => {
  it("authorizes before appending a hash-linked, data-minimized review event", async () => {
    const { audit, events } = createHarness();
    const event = await audit.recordDecision({
      operator: { operatorId: "founder.operator-01", sessionCredential: "s".repeat(48) },
      operationId,
      decision: "CONFIRM_OUTCOME_UNKNOWN",
      reason: "Reviewed producer boundary; outcome remains uncertain.",
    });

    expect(events).toEqual([event]);
    expect(event).toMatchObject({
      schemaVersion: 1,
      eventId: "recovery-event-001",
      operationIdHash: expect.stringMatching(/^[a-f0-9]{64}$/),
      operatorId: "founder.operator-01",
      capability: COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
      decision: "CONFIRM_OUTCOME_UNKNOWN",
      recordedAt: "2026-11-08T10:00:00.000Z",
      previousEventHash: null,
      eventHash: expect.stringMatching(/^[a-f0-9]{64}$/),
    });
    expect(event).not.toHaveProperty("operationId");
    expect(event).not.toHaveProperty("artifact");
    expect(Object.isFrozen(event)).toBe(true);
  });

  it("rejects unauthorized operators without writing an audit event", async () => {
    const { audit, events } = createHarness(false);
    await expect(audit.recordDecision({
      operator: { operatorId: "untrusted.user", sessionCredential: "s".repeat(48) },
      operationId,
      decision: "CONFIRM_OUTCOME_UNKNOWN",
      reason: "Attempted review without required capability.",
    })).rejects.toThrow("not authorized");
    expect(events).toHaveLength(0);
  });

  it("rejects malformed operation identity and invalid operator identity", async () => {
    const { audit, events } = createHarness();
    await expect(audit.recordDecision({
      operator: { operatorId: "operator-1", sessionCredential: "s".repeat(48) },
      operationId: "not-a-hash",
      decision: "CONFIRM_OUTCOME_UNKNOWN",
      reason: "Reviewed operation identity carefully.",
    })).rejects.toThrow("SHA-256");
    await expect(audit.recordDecision({
      operator: { operatorId: " ", sessionCredential: "s".repeat(48) },
      operationId,
      decision: "CONFIRM_OUTCOME_UNKNOWN",
      reason: "Reviewed operation identity carefully.",
    })).rejects.toThrow("operator identity");
    expect(events).toHaveLength(0);
  });

  it("requires a meaningful reason", async () => {
    const { audit, events } = createHarness();
    await expect(audit.recordDecision({
      operator: { operatorId: "operator-1", sessionCredential: "s".repeat(48) },
      operationId,
      decision: "CLOSE_INVESTIGATION_NO_EFFECT",
      reason: "no",
    })).rejects.toThrow("reason");
    expect(events).toHaveLength(0);
  });

  it("does not expose a reset or recapture operation", () => {
    const { audit } = createHarness();
    expect(audit).not.toHaveProperty("reset");
    expect(audit).not.toHaveProperty("recapture");
    expect(audit).not.toHaveProperty("delete");
  });
});
