
/**
 * MysticOS Runtime Healing Memory Governance Adapter
 *
 * Infrastructure adapter connecting runtime memory ports to AI Memory.
 * Governance evaluation and audit always precede memory persistence.
 */

import type { MemoryRole } from "../../ai/memory/governance/MemoryAccessPolicy";
import type { MemoryRecord } from "../../ai/memory/MemoryRecord";

import { memoryGovernanceService } from "../../ai/memory/governance/MemoryGovernanceService";
import { memoryAuditLog } from "../../ai/memory/governance/MemoryAuditLog";
import { memoryIntelligenceBridge } from "../../intelligence/memory/MemoryIntelligenceBridge";

import type {
  RuntimeHealingMemoryDependencies,
  RuntimeHealingMemoryRecord,
  RuntimeHealingMemoryRole
} from "../contracts/RuntimeHealingMemoryGovernancePort";

/**
 * Creates the production dependencies connecting runtime ports
 * to the existing AI Memory infrastructure.
 */
function createDefaultDependencies(): RuntimeHealingMemoryDependencies {
  return {
    governance: {
      evaluate: (request) =>
        memoryGovernanceService.evaluate({
          actor: request.actor,
          role: request.role as MemoryRole,
          action: request.action,
          memory: request.memory as MemoryRecord,
          purpose: request.purpose,
          confidence: request.confidence
        })
    },

    audit: {
      record: (entry) => memoryAuditLog.record(entry)
    },

    memory: {
      add: (memory) =>
        memoryIntelligenceBridge.add(memory as MemoryRecord),

      analyze: () => memoryIntelligenceBridge.analyze()
    }
  };
}

export class RuntimeHealingMemoryGovernanceBridge {
  private readonly dependencies: RuntimeHealingMemoryDependencies;

  /**
   * Dependencies are injectable for tests and alternative adapters.
   * The default preserves the original zero-argument constructor API.
   */
  constructor(
    dependencies: RuntimeHealingMemoryDependencies =
      createDefaultDependencies()
  ) {
    this.dependencies = dependencies;
  }

  rememberHealing(
    actor: string,
    role: RuntimeHealingMemoryRole,
    healingData: Record<string, unknown>
  ) {
    const now = Date.now();

    const memory: RuntimeHealingMemoryRecord = {
      id: crypto.randomUUID(),
      agentId: actor,
      category: "experience",
      source: "system",
      content: healingData,
      importance: 0.8,
      confidence: (healingData.confidence as number | undefined) ?? 0,
      createdAt: now,
      updatedAt: now
    };

    const decision = this.dependencies.governance.evaluate({
      actor,
      role,
      action: "WRITE",
      memory,
      purpose: "runtime healing memory",
      confidence: memory.confidence
    });

    // Always record the governance outcome before attempting persistence.
    this.dependencies.audit.record({
      actor,
      action: "RUNTIME_HEALING_WRITE",
      allowed: decision.allowed,
      timestamp: Date.now(),
      detail: {
        source: "RuntimeHealingMemoryGovernanceBridge",
        decision: decision.decision,
        reason: decision.reason,
        component: healingData.component,
        healingAction: healingData.action,
        confidence: memory.confidence
      }
    });

    // DENY and REVIEW must not persist the memory.
    if (!decision.allowed) {
      return {
        allowed: false,
        decision: decision.decision,
        reason: decision.reason
      };
    }

    const stored = this.dependencies.memory.add(memory);

    return {
      allowed: true,
      decision: "ALLOW" as const,
      reason: decision.reason,
      memory: stored
    };
  }

  analyze() {
    return this.dependencies.memory.analyze();
  }
}

/**
 * Backward-compatible singleton using production dependencies.
 */
export const runtimeHealingMemoryGovernanceBridge =
  new RuntimeHealingMemoryGovernanceBridge();