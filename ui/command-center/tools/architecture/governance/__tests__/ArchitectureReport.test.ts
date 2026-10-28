
import { describe, expect, it } from "vitest";
import { ArchitectureReport } from "../../ArchitectureReport";
import { ImportGraph } from "../../ImportGraph";
import type { LayerReport } from "../../LayerValidator";
import type { LayerViolationIdentity } from "../GovernanceResolver";

describe("ArchitectureReport governance evidence", () => {
    const graph = new ImportGraph();

    const circular = {
        cycles: []
    };

    const rawViolation = {
        from: "src/core/runtime/Example.ts",
        to: "src/core/ai/Example.ts",
        fromLayer: "core",
        toLayer: "intelligence"
    };

    const layers: LayerReport = {
        violations: [rawViolation]
    };

    const effectiveViolation: LayerViolationIdentity = {
        sourceLayer: "core",
        targetLayer: "intelligence",
        ruleId: "RULE_CORE_TO_INTELLIGENCE",
        from: rawViolation.from,
        to: rawViolation.to
    };

    const approvedViolation: LayerViolationIdentity = {
        sourceLayer: "core",
        targetLayer: "intelligence",
        ruleId: "RULE_CORE_TO_INTELLIGENCE",
        from: "src/core/runtime/Approved.ts",
        to: "src/core/ai/Approved.ts"
    };

    it("marks governance as not evaluated for legacy callers", () => {
        const report = ArchitectureReport.generate(
            graph,
            circular,
            layers
        );

        expect(report.governance.evaluated).toBe(false);
        expect(report.effectiveLayerViolations).toEqual([]);
        expect(report.approvedLayerViolations).toEqual([]);
        expect(report.layerViolations).toEqual([rawViolation]);
        expect(report.summary.violations).toBe(1);
    });

    it("preserves governance results when provided", () => {
        const report = ArchitectureReport.generate(
            graph,
            circular,
            layers,
            {
                effectiveViolations: [effectiveViolation],
                approvedViolations: [approvedViolation]
            }
        );

        expect(report.governance.evaluated).toBe(true);
        expect(report.effectiveLayerViolations).toEqual([
            effectiveViolation
        ]);
        expect(report.approvedLayerViolations).toEqual([
            approvedViolation
        ]);

        // Raw evidence remains independent of governance results.
        expect(report.layerViolations).toEqual([rawViolation]);
        expect(report.summary.violations).toBe(1);
    });
});