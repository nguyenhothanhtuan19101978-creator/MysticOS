import { describe, expect, it } from "vitest";
import type { AgentTask, DailyResearchReport, DrawRecord, Finding, LotteryDefinition, ResearchRequest } from "./MysticNumberLabContracts";

describe("Mystic Number Lab versioned contracts", () => {
    it("exposes the multi-region lottery and draw shapes", () => {
        const definition: LotteryDefinition = {
            schemaVersion: 1, lotteryTypeId: "lotto", regionId: "north", version: "1.0.0",
            displayName: "Lotto", numberCount: 2, minNumber: 1, maxNumber: 10,
            allowDuplicates: false, orderMatters: false
        };
        const draw: DrawRecord = {
            schemaVersion: 1, drawId: "d1", lotteryTypeId: "lotto", regionId: "north",
            definitionVersion: "1.0.0", drawAt: "2026-01-01T00:00:00Z", numbers: [2, 8],
            source: { sourceId: "official", sourceRecordId: "r1", sourceHash: "sha256:abc" },
            importedAt: "2026-01-02T00:00:00Z", status: "pending"
        };
        expect(definition.regionId).toBe("north");
        expect(draw.numbers).toEqual([2, 8]);
    });

    it("supports research tasks, findings and explicit no-edge reports", () => {
        const request: ResearchRequest = {
            schemaVersion: 1, requestId: "r1", lotteryTypeId: "lotto", regionId: "north",
            definitionVersion: "1.0.0", analysisAsOf: "2026-02-01T00:00:00Z",
            datasetVersion: "ds1", dateRange: { from: "2026-01-01T00:00:00Z", to: "2026-01-31T00:00:00Z" },
            researchMode: "descriptive", methodIds: ["frequency"], validationPolicyVersion: "1.0.0"
        };
        const task: AgentTask = { runId: "run1", taskId: "task1", agentId: "stats", skillIds: ["MN-03"], inputArtifactIds: ["ds1"], objective: "Describe frequencies", constraints: ["No prediction claims"] };
        const finding: Finding = { findingId: "f1", statement: "No evidence of deviation", metricId: "chi-square", value: 1.2, sampleSize: 100, evidenceLevel: "exploratory", limitations: ["Finite sample"] };
        const report: DailyResearchReport = {
            schemaVersion: 1, runId: "run1", generatedAt: "2026-02-01T01:00:00Z", analysisAsOf: request.analysisAsOf,
            lotteryTypeId: "lotto", regionId: "north", definitionVersion: "1.0.0", datasetVersion: "ds1",
            datasetHash: "sha256:dataset", findings: [finding],
            validation: { passed: false, policyVersion: "1.0.0", checks: [] },
            conclusion: "no_edge_detected", limitations: ["Historical data does not establish future advantage"]
        };
        expect(task.skillIds).toContain("MN-03");
        expect(report.conclusion).toBe("no_edge_detected");
    });
});
