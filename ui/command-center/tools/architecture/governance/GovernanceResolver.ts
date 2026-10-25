import { APPROVED_VIOLATIONS } from "./ApprovedViolations";

export interface LayerViolationIdentity {
  sourceLayer: string;
  targetLayer: string;
  ruleId: string;
  from: string;
  to: string;
}

function normalizeModulePath(value: string): string {
  let normalized = value.replace(/\\/g, "/").toLowerCase();
  const sourceIndex = normalized.lastIndexOf("/src/");
  if (sourceIndex >= 0) {
    normalized = normalized.slice(sourceIndex + 1);
  }
  normalized = normalized.replace(/^\.\//, "");
  normalized = normalized.replace(/\.(tsx?)$/, "");
  return normalized;
}

export class GovernanceResolver {
  isApproved(violation: LayerViolationIdentity): boolean {
    return APPROVED_VIOLATIONS.some(
      (approved) =>
        approved.ruleId === violation.ruleId &&
        approved.sourceLayer === violation.sourceLayer &&
        approved.targetLayer === violation.targetLayer &&
        normalizeModulePath(approved.from) ===
          normalizeModulePath(violation.from) &&
        normalizeModulePath(approved.to) === normalizeModulePath(violation.to),
    );
  }

  resolve(violations: LayerViolationIdentity[]): LayerViolationIdentity[] {
    return this.filter(violations);
  }

  filter(violations: LayerViolationIdentity[]): LayerViolationIdentity[] {
    return violations.filter((violation) => !this.isApproved(violation));
  }

  countApproved(violations: LayerViolationIdentity[]): number {
    return violations.length - this.filter(violations).length;
  }
}
