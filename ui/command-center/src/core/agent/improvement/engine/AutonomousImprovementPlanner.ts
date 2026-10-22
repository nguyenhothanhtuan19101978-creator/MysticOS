import type { ImprovementPlanningContract } from "../contract/ImprovementPlanningContract";

import type {
  ImprovementPlanContract,
  ImprovementAction,
  ImprovementPlanPriority,
} from "../contract/ImprovementPlanContract";

type ImprovementIssue = {
  issueId?: string;
  category?: string;
  title?: string;
  severity?: ImprovementPlanPriority;
  confidence?: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isImprovementPlanPriority(
  value: unknown,
): value is ImprovementPlanPriority {
  return (
    value === "LOW" ||
    value === "MEDIUM" ||
    value === "HIGH" ||
    value === "CRITICAL"
  );
}

function readIssue(value: unknown): ImprovementIssue {
  if (!isRecord(value)) {
    return {};
  }

  return {
    issueId: typeof value.issueId === "string" ? value.issueId : undefined,
    category: typeof value.category === "string" ? value.category : undefined,
    title: typeof value.title === "string" ? value.title : undefined,
    severity: isImprovementPlanPriority(value.severity)
      ? value.severity
      : undefined,
    confidence:
      typeof value.confidence === "number" && Number.isFinite(value.confidence)
        ? value.confidence
        : undefined,
  };
}

export class AutonomousImprovementPlanner implements ImprovementPlanningContract {
  createPlan(issue: unknown): ImprovementPlanContract {
    const details = readIssue(issue);

    const action: ImprovementAction = {
      actionId: `action-${Date.now()}`,
      type: this.detectAction(details),
      description: this.createDescription(details),
      priority: details.severity ?? "MEDIUM",
    };

    return {
      planId: `plan-${Date.now()}`,
      issueId: details.issueId ?? "unknown",
      objective: "Improve repository quality and stability",
      actions: [action],
      confidence: details.confidence ?? 0.5,
      createdAt: Date.now(),
    };
  }

  private detectAction(issue: ImprovementIssue) {
    switch (issue.category) {
      case "ARCHITECTURE":
        return "REFACTOR";
      case "BUILD":
        return "FIX";
      case "DEPENDENCY":
        return "OPTIMIZE";
      default:
        return "ANALYZE";
    }
  }

  private createDescription(issue: ImprovementIssue) {
    return `Analyze improvement opportunity: ${issue.title ?? "unknown issue"}`;
  }
}
