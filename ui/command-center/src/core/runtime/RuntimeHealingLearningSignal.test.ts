import { describe, expect, it, vi } from "vitest";

import {
  RuntimeHealingLearningSignalService
} from "./RuntimeHealingLearningSignal";

import type {
  RuntimeHealingGovernanceInsight
} from "./RuntimeHealingGovernanceFeedback";

function createFeedback(
  overrides: Partial<RuntimeHealingGovernanceInsight> = {}
): RuntimeHealingGovernanceInsight {
  return {
    totalDecisions: 10,
    allowed: 8,
    denied: 2,
    review: 0,
    successRate: 0.8,
    ...overrides
  };
}

function createService(
  feedback: RuntimeHealingGovernanceInsight
) {
  const analyze = vi.fn(() => feedback);

  return {
    service: new RuntimeHealingLearningSignalService({ analyze }),
    analyze
  };
}

describe("RuntimeHealingLearningSignalService", () => {
  it("reports STABLE when success rate is at least 80%", () => {
    const { service } = createService(
      createFeedback({ successRate: 0.8 })
    );

    const signal = service.generate();

    expect(signal).toEqual({
      totalEvents: 10,
      successRate: 0.8,
      stabilityLevel: "STABLE",
      recommendation: "Runtime healing behavior is stable."
    });
  });

  it("reports WARNING when success rate is below 80% but at least 50%", () => {
    const { service } = createService(
      createFeedback({ successRate: 0.65 })
    );

    const signal = service.generate();

    expect(signal.stabilityLevel).toBe("WARNING");
    expect(signal.recommendation).toBe(
      "Healing performance should be monitored."
    );
  });

  it("reports UNSTABLE when decisions exist and success rate is below 50%", () => {
    const { service } = createService(
      createFeedback({ successRate: 0.4 })
    );

    const signal = service.generate();

    expect(signal.stabilityLevel).toBe("UNSTABLE");
    expect(signal.recommendation).toBe(
      "Healing reliability requires investigation."
    );
  });

  it("requests feedback each time a signal is generated", () => {
    const { service, analyze } = createService(createFeedback());

    service.generate();
    service.generate();

    expect(analyze).toHaveBeenCalledTimes(2);
  });

  it("preserves the existing behavior when no decisions exist", () => {
    const { service } = createService(
      createFeedback({
        totalDecisions: 0,
        allowed: 0,
        denied: 0,
        review: 0,
        successRate: 0
      })
    );

    expect(service.generate()).toEqual({
      totalEvents: 0,
      successRate: 0,
      stabilityLevel: "WARNING",
      recommendation: "Healing performance should be monitored."
    });
  });
});
