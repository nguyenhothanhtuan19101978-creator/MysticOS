import { describe, expect, it } from "vitest";
import type { DatasetIdentity } from "./DatasetIdentity";
import {
    createGenericResearchResultEnvelope,
    createRegionalResearchResultEnvelope
} from "./DescriptiveResearchReport";
import type { RegionalLotteryDefinition } from "../contracts/RegionalLotteryContracts";

const genericIdentity: DatasetIdentity = {
    datasetVersion: "dataset-2026-11",
    lotteryTypeId: "generic-test",
    regionId: "region-a",
    definitionVersion: "1.0.0",
    drawCount: 12,
    contentHash: "sha256:generic-fixture"
};

const regionalDefinition: RegionalLotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "regional-test",
    issuerId: "issuer-a",
    issuanceId: "issuance-a",
    regionId: "south",
    version: "2.0.0",
    effectiveFrom: "2026-01-01",
    displayName: "Regional test",
    timeZone: "Asia/Ho_Chi_Minh",
    stationPolicy: "multiple",
    definitionSource: {
        sourceId: "official",
        sourceRecordId: "definition",
        sourceHash: "sha256:definition"
    },
    prizeTiers: [
        { tierId: "special", displayName: "Special", digitLength: 6, resultCount: 1 }
    ]
};

const regionalIdentity = {
    datasetVersion: "regional-2026-11",
    lotteryTypeId: "regional-test",
    issuerId: "issuer-a",
    issuanceId: "issuance-a",
    regionId: "south" as const,
    definitionVersion: "2.0.0",
    drawCount: 8,
    resultCount: 8,
    contentHash: "sha256:regional-fixture"
};

const metric = {
    methodId: "generic-frequency-v1",
    methodVersion: "1",
    sampleSize: 12,
    observationUnit: "validated-draw",
    assumptions: ["Only validated draws are included."],
    limitations: ["Historical description; not a prediction."],
    data: { value: 7, count: 3 }
};

describe("DescriptiveResearchReport", () => {
    it("creates a deterministic generic envelope with matched dataset scope and metric metadata", () => {
        const result = createGenericResearchResultEnvelope({
            datasetIdentity: genericIdentity,
            scope: {
                lotteryTypeId: "generic-test",
                regionId: "region-a",
                definitionVersion: "1.0.0"
            },
            metrics: [metric]
        });

        expect(result).toMatchObject({
            schemaVersion: 1,
            domain: "generic",
            datasetIdentity: genericIdentity,
            scope: {
                lotteryTypeId: "generic-test",
                regionId: "region-a",
                definitionVersion: "1.0.0"
            },
            metrics: [metric]
        });
        expect(result.limitations.length).toBeGreaterThan(0);
    });

    it("rejects a generic dataset identity that does not match the declared scope", () => {
        expect(() => createGenericResearchResultEnvelope({
            datasetIdentity: genericIdentity,
            scope: {
                lotteryTypeId: "generic-test",
                regionId: "other-region",
                definitionVersion: "1.0.0"
            },
            metrics: [metric]
        })).toThrow(/identity|scope/i);
    });

    it("creates a regional envelope with issuer, issuance, station and tier scope", () => {
        const result = createRegionalResearchResultEnvelope({
            definition: regionalDefinition,
            datasetIdentity: regionalIdentity,
            stationId: "station-a",
            tierIds: ["special"],
            metrics: [{
                methodId: "regional-result-frequency-v1",
                methodVersion: "1",
                sampleSize: 8,
                observationUnit: "validated-prize-result",
                assumptions: ["One prize result row is one occurrence."],
                limitations: ["Historical description; not a prediction."],
                data: { value: "07", count: 2 }
            }]
        });

        expect(result).toMatchObject({
            schemaVersion: 1,
            domain: "regional",
            datasetIdentity: regionalIdentity,
            scope: {
                lotteryTypeId: "regional-test",
                issuerId: "issuer-a",
                issuanceId: "issuance-a",
                regionId: "south",
                definitionVersion: "2.0.0",
                stationId: "station-a",
                tierIds: ["special"]
            }
        });
    });

    it("requires explicit station scope for a multi-station regional definition", () => {
        expect(() => createRegionalResearchResultEnvelope({
            definition: regionalDefinition,
            datasetIdentity: regionalIdentity,
            tierIds: ["special"],
            metrics: [metric]
        })).toThrow(/station/i);
    });

    it("rejects regional identity mismatches and unknown tiers", () => {
        expect(() => createRegionalResearchResultEnvelope({
            definition: regionalDefinition,
            datasetIdentity: { ...regionalIdentity, issuerId: "issuer-b" },
            stationId: "station-a",
            tierIds: ["special"],
            metrics: [metric]
        })).toThrow(/identity|scope/i);

        expect(() => createRegionalResearchResultEnvelope({
            definition: regionalDefinition,
            datasetIdentity: regionalIdentity,
            stationId: "station-a",
            tierIds: ["unknown"],
            metrics: [metric]
        })).toThrow(/tier/i);
    });

    it("rejects invalid metric metadata rather than publishing an incomplete report", () => {
        expect(() => createGenericResearchResultEnvelope({
            datasetIdentity: genericIdentity,
            scope: {
                lotteryTypeId: "generic-test",
                regionId: "region-a",
                definitionVersion: "1.0.0"
            },
            metrics: [{ ...metric, sampleSize: -1 }]
        })).toThrow(/sampleSize/i);

        expect(() => createGenericResearchResultEnvelope({
            datasetIdentity: genericIdentity,
            scope: {
                lotteryTypeId: "generic-test",
                regionId: "region-a",
                definitionVersion: "1.0.0"
            },
            metrics: [{ ...metric, limitations: [] }]
        })).toThrow(/limitation/i);
    });

    it("preserves exact digit-string data and does not mutate caller arrays", () => {
        const tierIds = ["special"];
        const assumptions = ["Explicit model selected."];
        const limitations = ["No predictive claim."];
        const metrics = [{
            methodId: "regional-two-digit-uniform-marginal-v1",
            methodVersion: "1",
            sampleSize: 1,
            observationUnit: "validated-prize-result",
            assumptions,
            limitations,
            data: { value: "07" }
        }];
        const before = structuredClone({ tierIds, assumptions, limitations, metrics });

        const result = createRegionalResearchResultEnvelope({
            definition: regionalDefinition,
            datasetIdentity: regionalIdentity,
            stationId: "station-a",
            tierIds,
            metrics
        });

        expect(result.metrics[0].data).toEqual({ value: "07" });
        expect({ tierIds, assumptions, limitations, metrics }).toEqual(before);
        expect(result.scope.tierIds).not.toBe(tierIds);
        expect(result.metrics[0].assumptions).not.toBe(assumptions);
    });
});
