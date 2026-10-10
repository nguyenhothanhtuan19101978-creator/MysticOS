import { describe, expect, it, vi } from "vitest";
import {
  RuntimeHealingGovernanceFeedback
} from "./RuntimeHealingGovernanceFeedbackService";
import type {
  RuntimeHealingAuditEntry
} from "./contracts/RuntimeHealingMemoryGovernancePort";

function createEntry(
  overrides: Partial<RuntimeHealingAuditEntry> = {}
): RuntimeHealingAuditEntry {
  return {
    actor: "TEST-RUNTIME",
    action: "RUNTIME_HEALING_WRITE",
    allowed: true,
    timestamp: 1,
    ...overrides
  };
}

function createFeedback(entries: RuntimeHealingAuditEntry[]) {
  return new RuntimeHealingGovernanceFeedback({
    list: vi.fn(() => entries)
  });
}

describe("RuntimeHealingGovernanceFeedback", () => {
  it("returns zeroed statistics when the audit log is empty", () => {
    expect(createFeedback([]).analyze()).toEqual({
      totalDecisions: 0,
      allowed: 0,
      denied: 0,
      review: 0,
      successRate: 0
    });
  });

  it("counts allowed and denied runtime healing writes", () => {
    const feedback = createFeedback([
      createEntry({ allowed: true }),
      createEntry({ allowed: true, timestamp: 2 }),
      createEntry({ allowed: false, timestamp: 3 })
    ]);

    expect(feedback.analyze()).toEqual({
      totalDecisions: 3,
      allowed: 2,
      denied: 1,
      review: 0,
      successRate: 2 / 3
    });
  });

  it("counts REVIEW decisions recorded in audit details", () => {
    const feedback = createFeedback([
      createEntry({
        allowed: false,
        detail: { decision: "REVIEW" }
      }),
      createEntry({
        allowed: false,
        timestamp: 2,
        detail: { decision: "DENY" }
      })
    ]);

    expect(feedback.analyze()).toEqual({
      totalDecisions: 2,
      allowed: 0,
      denied: 2,
      review: 1,
      successRate: 0
    });
  });

  it("ignores audit entries from unrelated actions", () => {
    const feedback = createFeedback([
      createEntry({ allowed: true }),
      createEntry({
        action: "OTHER_ACTION",
        allowed: false,
        timestamp: 2,
        detail: { decision: "REVIEW" }
      })
    ]);

    expect(feedback.analyze()).toEqual({
      totalDecisions: 1,
      allowed: 1,
      denied: 0,
      review: 0,
      successRate: 1
    });
  });
});
