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

type RuntimeHealingDecision = "ALLOW" | "DENY" | "REVIEW";

function getRecordedDecision(
  entry: RuntimeHealingAuditEntry
): RuntimeHealingDecision | undefined {
  if (
    entry.detail === null ||
    typeof entry.detail !== "object" ||
    !("decision" in entry.detail)
  ) {
    return undefined;
  }

  const decision = entry.detail.decision;

  if (
    decision === "ALLOW" ||
    decision === "DENY" ||
    decision === "REVIEW"
  ) {
    return decision;
  }

  return undefined;
}

export class RuntimeHealingGovernanceFeedback {
  private readonly auditReader: RuntimeHealingAuditReaderPort;

  constructor(auditReader: RuntimeHealingAuditReaderPort) {
    this.auditReader = auditReader;
  }

  analyze(): RuntimeHealingGovernanceInsight {
    const entries: RuntimeHealingAuditEntry[] =
      this.auditReader.list();

    const runtimeEntries = entries.filter(
      (entry) => entry.action === "RUNTIME_HEALING_WRITE"
    );

    let allowed = 0;
    let denied = 0;
    let review = 0;

    for (const entry of runtimeEntries) {
      const decision = getRecordedDecision(entry);

      if (decision === "ALLOW") {
        allowed += 1;
      } else if (decision === "DENY") {
        denied += 1;
      } else if (decision === "REVIEW") {
        review += 1;
      } else if (entry.allowed) {
        // Backward compatibility for legacy audit entries.
        allowed += 1;
      } else {
        // Legacy entries without a recognized decision are
        // treated as denied because their exact outcome is unknown.
        denied += 1;
      }
    }

    return {
      totalDecisions: runtimeEntries.length,
      allowed,
      denied,
      review,
      successRate:
        runtimeEntries.length === 0
          ? 0
          : allowed / runtimeEntries.length
    };
  }
}
