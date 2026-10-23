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

  it("counts ALLOW, DENY, and REVIEW as separate outcomes", () => {
    const feedback = createFeedback([
      createEntry({
        allowed: true,
        detail: { decision: "ALLOW" }
      }),
      createEntry({
        allowed: false,
        timestamp: 2,
        detail: { decision: "DENY" }
      }),
      createEntry({
        allowed: false,
        timestamp: 3,
        detail: { decision: "REVIEW" }
      })
    ]);

    expect(feedback.analyze()).toEqual({
      totalDecisions: 3,
      allowed: 1,
      denied: 1,
      review: 1,
      successRate: 1 / 3
    });
  });

  it("uses the recorded decision even if allowed is inconsistent", () => {
    const feedback = createFeedback([
      createEntry({
        allowed: false,
        detail: { decision: "ALLOW" }
      }),
      createEntry({
        allowed: true,
        timestamp: 2,
        detail: { decision: "DENY" }
      }),
      createEntry({
        allowed: true,
        timestamp: 3,
        detail: { decision: "REVIEW" }
      })
    ]);

    expect(feedback.analyze()).toEqual({
      totalDecisions: 3,
      allowed: 1,
      denied: 1,
      review: 1,
      successRate: 1 / 3
    });
  });

  it("preserves legacy counting when decision details are missing", () => {
    const feedback = createFeedback([
      createEntry({ allowed: true }),
      createEntry({
        allowed: false,
        timestamp: 2
      })
    ]);

    expect(feedback.analyze()).toEqual({
      totalDecisions: 2,
      allowed: 1,
      denied: 1,
      review: 0,
      successRate: 0.5
    });
  });

  it("treats unrecognized decisions as legacy entries", () => {
    const feedback = createFeedback([
      createEntry({
        allowed: true,
        detail: { decision: "UNKNOWN" }
      }),
      createEntry({
        allowed: false,
        timestamp: 2,
        detail: { decision: "UNKNOWN" }
      })
    ]);

    expect(feedback.analyze()).toEqual({
      totalDecisions: 2,
      allowed: 1,
      denied: 1,
      review: 0,
      successRate: 0.5
    });
  });

  it("ignores audit entries from unrelated actions", () => {
    const feedback = createFeedback([
      createEntry({
        allowed: true,
        detail: { decision: "ALLOW" }
      }),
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
