import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../ArchitectureHistory", () => ({
    ArchitectureHistory: class {
        load() {
            return [];
        }

        save() {
            // History persistence is outside the scope of this unit test.
        }
    }
}));

import { ArchitectureIntelligenceRunner } from "../ArchitectureIntelligenceRunner";
import type { ArchitectureReportData } from "../ArchitectureReport";

describe("ArchitectureIntelligenceRunner governance integration", () => {
    const rawViolation = {
        from: "src/core/runtime/ApprovedAdapter.ts",
        to: "src/core/ai/ApprovedService.ts",
        fromLayer: "core",
        toLayer: "intelligence"
    };

    const approvedIdentity = {
        sourceLayer: "core",
        targetLayer: "intelligence",
        ruleId: "RULE_CORE_TO_INTELLIGENCE",
        from: rawViolation.from,
        to: rawViolation.to
    };

    const createReport = (
        evaluated: boolean
    ): ArchitectureReportData => ({
        summary: {
            files: 20,
            imports: 30,
            cycles: 0,
            // This remains the raw observed count for audit/history.
            violations: 1
        },
        hotspots: [],
        cycles: [],
        layerViolations: [rawViolation],
        governance: { evaluated },
        effectiveLayerViolations: [],
        approvedLayerViolations: evaluated ? [approvedIdentity] : []
    });

    beforeEach(() => {
        vi.restoreAllMocks();
    });

    it("excludes approved edges from current risk and score while retaining raw history", () => {
        const result = ArchitectureIntelligenceRunner.run(createReport(true));

        expect(result.score.factors.layering).toBe(100);
        expect(result.risk.risks.some(risk => risk.type === "LAYER_VIOLATION")).toBe(false);
        expect(result.snapshot.violations).toBe(1);
    });

    it("preserves raw-violation behavior for legacy reports without evaluated governance", () => {
        const result = ArchitectureIntelligenceRunner.run(createReport(false));

        expect(result.score.factors.layering).toBe(85);
        expect(result.risk.risks.some(risk => risk.type === "LAYER_VIOLATION")).toBe(true);
        expect(result.snapshot.violations).toBe(1);
    });
});
