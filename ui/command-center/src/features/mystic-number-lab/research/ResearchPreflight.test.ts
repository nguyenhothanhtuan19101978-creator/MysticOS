import { describe, expect, it } from "vitest";
import {
    evaluateResearchPreflight,
    UNCONFIGURED_RESEARCH_PREFLIGHT
} from "./ResearchPreflight";

describe("evaluateResearchPreflight", () => {
    it("fails closed when the production dossier is absent", () => {
        const report = evaluateResearchPreflight(UNCONFIGURED_RESEARCH_PREFLIGHT);

        expect(report.ready).toBe(false);
        expect(report.checks).toHaveLength(7);
        expect(report.blockers).toHaveLength(7);
        expect(report.checks.every(check => !check.ready)).toBe(true);
    });

    it("summarizes complete verifier facts without granting execution authority", () => {
        const report = evaluateResearchPreflight({
            consensusDatasetAvailable: true,
            consensusProvenanceVerified: true,
            reviewedHmmRegistryAvailable: true,
            approvedP4PreregistrationAvailable: true,
            sourceBoundP4RegistryAvailable: true,
            completeFiveRoleAdapterManifestAvailable: true,
            productionExecutionCompositionAvailable: true
        });

        expect(report.ready).toBe(true);
        expect(report.blockers).toEqual([]);
        expect(report.checks.every(check => check.ready)).toBe(true);
    });

    it("rejects truthy values that are not literal boolean true", () => {
        const report = evaluateResearchPreflight({
            ...UNCONFIGURED_RESEARCH_PREFLIGHT,
            consensusDatasetAvailable: "true" as unknown as boolean
        });

        expect(report.ready).toBe(false);
        expect(report.checks[0].ready).toBe(false);
        expect(report.blockers).toHaveLength(7);
    });

    it("reports the exact missing evidence without weakening other gates", () => {
        const report = evaluateResearchPreflight({
            ...UNCONFIGURED_RESEARCH_PREFLIGHT,
            consensusDatasetAvailable: true,
            consensusProvenanceVerified: true
        });

        expect(report.ready).toBe(false);
        expect(report.checks.filter(check => check.ready)).toHaveLength(2);
        expect(report.blockers).toHaveLength(5);
        expect(report.blockers.join(" ")).toContain("HMM parameter registry");
        expect(report.blockers.join(" ")).toContain("P4");
    });
});
