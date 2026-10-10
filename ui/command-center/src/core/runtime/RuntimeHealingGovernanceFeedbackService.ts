import type {
  RuntimeHealingAuditEntry,
  RuntimeHealingAuditReaderPort
} from "./contracts/RuntimeHealingMemoryGovernancePort";

export interface RuntimeHealingGovernanceInsight {
  totalDecisions: number;
  allowed: number;
  denied: number;
  review: number;
  successRate: number;
}

export class RuntimeHealingGovernanceFeedback {
  private readonly auditReader: RuntimeHealingAuditReaderPort;

  constructor(auditReader: RuntimeHealingAuditReaderPort) {
    this.auditReader = auditReader;
  }

  analyze(): RuntimeHealingGovernanceInsight {
    const entries: RuntimeHealingAuditEntry[] = this.auditReader.list();
    const runtimeEntries = entries.filter(
      (entry) => entry.action === "RUNTIME_HEALING_WRITE"
    );

    const allowed = runtimeEntries.filter(
      (entry) => entry.allowed
    ).length;

    const denied = runtimeEntries.filter(
      (entry) => !entry.allowed
    ).length;

    const review = runtimeEntries.filter(
      (entry) =>
        entry.detail !== null &&
        typeof entry.detail === "object" &&
        "decision" in entry.detail &&
        entry.detail.decision === "REVIEW"
    ).length;

    return {
      totalDecisions: runtimeEntries.length,
      allowed,
      denied,
      review,
      successRate: runtimeEntries.length === 0
        ? 0
        : allowed / runtimeEntries.length
    };
  }
}
