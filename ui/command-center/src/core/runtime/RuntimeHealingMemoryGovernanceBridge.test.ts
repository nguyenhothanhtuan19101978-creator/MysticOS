import { describe, expect, it, vi } from "vitest";

import {
  RuntimeHealingMemoryGovernanceBridge,
} from "./adapters/RuntimeHealingMemoryGovernanceAdapter";

import type {
  RuntimeHealingGovernanceDecision,
  RuntimeHealingMemoryDependencies,
  RuntimeHealingMemoryRecord,
} from "./contracts/RuntimeHealingMemoryGovernancePort";

function createHarness(
  decision: RuntimeHealingGovernanceDecision,
) {
  const events: string[] = [];

  const storedMemory: RuntimeHealingMemoryRecord = {
    id: "stored-memory",
    agentId: "runtime-agent",
    category: "experience",
    source: "system",
    content: { component: "scheduler", action: "restart" },
    importance: 0.8,
    confidence: 0.9,
    createdAt: 100,
    updatedAt: 100,
  };

  const governance = {
    evaluate: vi.fn(() => {
      events.push("governance");
      return decision;
    }),
  };

  const audit = {
    record: vi.fn(() => {
      events.push("audit");
    }),
  };

  const memory = {
    add: vi.fn((_record: RuntimeHealingMemoryRecord) => {
      void _record;
      events.push("memory");
      return storedMemory;
    }),
    analyze: vi.fn(() => ({
      totalMemories: 1,
      experienceCount: 1,
      knowledgeCount: 0,
      insightCount: 0,
      averageConfidence: 0.9,
    })),
  };

  const dependencies: RuntimeHealingMemoryDependencies = {
    governance,
    audit,
    memory,
  };

  return {
    bridge: new RuntimeHealingMemoryGovernanceBridge(dependencies),
    events,
    governance,
    audit,
    memory,
    storedMemory,
  };
}

describe("RuntimeHealingMemoryGovernanceBridge", () => {
  it("audits an allowed decision before persisting memory", () => {
    const harness = createHarness({
      allowed: true,
      decision: "ALLOW",
      reason: "Policy passed",
    });

    const result = harness.bridge.rememberHealing(
      "runtime-agent",
      "RUNTIME",
      {
        component: "scheduler",
        action: "restart",
        confidence: 0.9,
      },
    );

    expect(result).toMatchObject({
      allowed: true,
      decision: "ALLOW",
      reason: "Policy passed",
      memory: harness.storedMemory,
    });

    expect(harness.governance.evaluate).toHaveBeenCalledWith(
      expect.objectContaining({
        actor: "runtime-agent",
        role: "RUNTIME",
        action: "WRITE",
        purpose: "runtime healing memory",
        confidence: 0.9,
        memory: expect.objectContaining({
          agentId: "runtime-agent",
          category: "experience",
          source: "system",
          confidence: 0.9,
        }),
      }),
    );

    expect(harness.audit.record).toHaveBeenCalledWith(
      expect.objectContaining({
        actor: "runtime-agent",
        action: "RUNTIME_HEALING_WRITE",
        allowed: true,
        detail: expect.objectContaining({
          source: "RuntimeHealingMemoryGovernanceBridge",
          decision: "ALLOW",
          component: "scheduler",
          healingAction: "restart",
          confidence: 0.9,
        }),
      }),
    );

    expect(harness.events).toEqual([
      "governance",
      "audit",
      "memory",
    ]);
    expect(harness.memory.add).toHaveBeenCalledTimes(1);
  });

  it.each([
    {
      decision: "DENY" as const,
      reason: "Role permission denied",
    },
    {
      decision: "REVIEW" as const,
      reason: "Manual review required",
    },
  ])(
    "audits $decision and never persists memory",
    ({ decision, reason }) => {
      const harness = createHarness({
        allowed: false,
        decision,
        reason,
      });

      const result = harness.bridge.rememberHealing(
        "runtime-agent",
        "RUNTIME",
        {
          component: "scheduler",
          action: "restart",
          confidence: 0.7,
        },
      );

      expect(result).toEqual({
        allowed: false,
        decision,
        reason,
      });

      expect(harness.events).toEqual([
        "governance",
        "audit",
      ]);

      expect(harness.audit.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "RUNTIME_HEALING_WRITE",
          allowed: false,
          detail: expect.objectContaining({
            decision,
            reason,
          }),
        }),
      );

      expect(harness.memory.add).not.toHaveBeenCalled();
    },
  );

  it("returns the memory port analysis unchanged", () => {
    const harness = createHarness({
      allowed: true,
      decision: "ALLOW",
      reason: "Policy passed",
    });

    const result = harness.bridge.analyze();

    expect(result).toEqual({
      totalMemories: 1,
      experienceCount: 1,
      knowledgeCount: 0,
      insightCount: 0,
      averageConfidence: 0.9,
    });

    expect(harness.memory.analyze).toHaveBeenCalledTimes(1);
    expect(harness.governance.evaluate).not.toHaveBeenCalled();
    expect(harness.audit.record).not.toHaveBeenCalled();
  });
});
