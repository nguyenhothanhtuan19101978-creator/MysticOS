import { describe, expect, it } from "vitest";
import { GovernanceResolver, type LayerViolationIdentity } from "../GovernanceResolver";
import { APPROVED_VIOLATIONS } from "../ApprovedViolations";
import { DependencyScanner } from "../../DependencyScanner";
import { LayerValidator } from "../../LayerValidator";
import { ViolationIdentityMapper } from "../ViolationIdentityMapper";
const source = "src/core/runtime/adapters/MemoryIntelligenceAdapter";
const supervisor = "src/core/ai/memory/supervisor";
const consolidation = "src/core/ai/memory/consolidation";

function edge(from: string, to: string): LayerViolationIdentity {
  return {
    sourceLayer: "core",
    targetLayer: "intelligence",
    ruleId: "RULE_CORE_TO_INTELLIGENCE",
    from,
    to,
  };
}

describe("GovernanceResolver — edge-scoped approvals", () => {
  const resolver = new GovernanceResolver();

  it("declares approvals for the two documented imports only", () => {
    expect(APPROVED_VIOLATIONS).toHaveLength(2);
    expect(APPROVED_VIOLATIONS.every(item => item.from && item.to)).toBe(true);
  });

  it("approves the Memory Supervisor and Consolidation edges", () => {
    expect(resolver.isApproved(edge(source, supervisor))).toBe(true);
    expect(resolver.isApproved(edge(source, consolidation))).toBe(true);
  });

  it("does not approve another edge merely because its layers and rule match", () => {
    const unrelated = edge(
      "src/core/runtime/RuntimeHealingMemoryGovernanceBridge",
      "src/core/ai/memory/governance/MemoryAccessPolicy",
    );

    expect(resolver.isApproved(unrelated)).toBe(false);
    expect(resolver.filter([unrelated])).toEqual([unrelated]);
    expect(resolver.countApproved([unrelated])).toBe(0);
  });

  it("approves scanner-style absolute Windows paths", () => {
    const scannerEdge = edge(
      "T:\\MysticOS\\ui\\command-center\\src\\core\\runtime\\adapters\\MemoryIntelligenceAdapter.ts",
      "T:\\MysticOS\\ui\\command-center\\src\\core\\ai\\memory\\supervisor",
    );

    expect(resolver.isApproved(scannerEdge)).toBe(true);
  });
  it("counts only the two exact approved edges", () => {
    const approved = [
      edge(source, supervisor),
      edge(source, consolidation),
    ];
    const unapproved = edge(
      "src/core/runtime/RuntimeHealingMemoryGovernanceBridge",
      "src/core/ai/memory/MemoryRecord",
    );

    expect(resolver.countApproved([...approved, unapproved])).toBe(2);
    expect(resolver.filter([...approved, unapproved])).toEqual([unapproved]);
  });
    it("approves only the two documented edges in the actual source scan", () => {
    const graph = new DependencyScanner().scan({ root: "src" });
    const violations = new LayerValidator(graph).validate().violations;
    const identities = new ViolationIdentityMapper().mapMany(violations);

    expect(violations).toHaveLength(8);
    expect(resolver.countApproved(identities)).toBe(2);
    expect(resolver.filter(identities)).toHaveLength(6);
  }, 15_000);
});


