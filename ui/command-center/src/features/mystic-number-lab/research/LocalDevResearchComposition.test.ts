import { describe, expect, it } from "vitest";
import { createMysticNumberLabLocalDevRun } from "./LocalDevResearchComposition";
import { ResearchPipelineOrchestrator } from "./ResearchPipelineOrchestrator";

describe("createMysticNumberLabLocalDevRun", () => {
    it("executes consensus-backed P3 measurements and keeps P4 explicitly not-run", async () => {
        const composition = await createMysticNumberLabLocalDevRun();

        expect(composition.dataset.consensus.validatedDraws).toHaveLength(16);
        expect(composition.dataset.consensus.quarantinedDraws).toHaveLength(0);
        expect(composition.input.configuration.methods).toEqual([
            { methodId: "composite-structural-index-v1", methodVersion: "1.0.0" }
        ]);
        expect(composition.input.configuration.nullModels).toEqual([]);

        const result = await ResearchPipelineOrchestrator.run(
            composition.dataset,
            composition.adapters
        );

        expect(result.status).toBe("partial");
        expect(result.evidenceLevel).toBe("raw_measurement");
        expect(result.measurements?.csi).toHaveLength(2);
        expect(result.measurements?.hmm).toHaveLength(2);
        expect(result.validation.null?.passed).toBe(false);
        expect(result.validation.null?.artifact).toMatchObject({
            executionProfile: "local-dev",
            stage: "p4_null_validation",
            status: "not-run"
        });
        expect(result.validation.walkForward).toBeNull();
        expect(result.validation.conformal).toBeNull();
        expect(result.limitations.join(" ")).toMatch(/Null validation did not pass/i);
    });
});
