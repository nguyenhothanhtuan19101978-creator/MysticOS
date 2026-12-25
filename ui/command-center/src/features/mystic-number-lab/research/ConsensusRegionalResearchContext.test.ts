import { describe, expect, it, vi } from "vitest";
import type { RegionalLotteryDefinition } from "../contracts/RegionalLotteryContracts";
import type {
    LotteryIssuerCatalogueEntry,
    LotteryStationCatalogueEntry
} from "../contracts/LotteryIssuerStationContracts";
import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import type { ConsensusBatchResult, ConsensusDrawRecord } from "../ingestion/CrossSourceConsensusGate";
import { createConsensusResearchDataset } from "./ConsensusResearchDataset";
import {
    CONSENSUS_TWO_DIGIT_TIER_PROJECTION,
    createConsensusRegionalResearchContext,
    type ConsensusRegionalResearchConfiguration
} from "./ConsensusRegionalResearchContext";

const hash = "sha256:" + "a".repeat(64);
const definitionSource = {
    sourceId: "official-definition-source",
    sourceRecordId: "definition-record-1",
    sourceHash: hash,
    sourceUrl: "https://example.test/definition"
};

const definition: RegionalLotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "regional-consensus-test",
    issuerId: "issuer-a",
    issuanceId: "issuance-a",
    regionId: "south",
    version: "2.0.0",
    effectiveFrom: "2026-01-01",
    displayName: "Regional consensus context test",
    timeZone: "Asia/Ho_Chi_Minh",
    stationPolicy: "multiple",
    definitionSource,
    // Full prize lengths deliberately differ from the gate's two-digit projection.
    prizeTiers: [
        { tierId: "special", displayName: "Special", digitLength: 5, resultCount: 2 },
        { tierId: "first", displayName: "First", digitLength: 3, resultCount: 1 }
    ]
};

const sourceEvidence: LotterySourceEvidenceRecord = {
    schemaVersion: 1,
    sourceId: definitionSource.sourceId,
    sourceRecordId: definitionSource.sourceRecordId,
    sourceVersion: "1",
    publisherId: "regulator-example",
    authority: "regulator",
    title: "Reviewed regional definition and catalogue notice",
    sourceUrl: "https://example.test/definition",
    contentHash: hash,
    retrievedAt: "2026-11-27T10:00:00+07:00",
    mediaType: "application/pdf",
    language: "vi"
};

const issuer: LotteryIssuerCatalogueEntry = {
    schemaVersion: 1,
    issuerId: "issuer-a",
    legalName: "Issuer A Legal Entity",
    displayName: "Issuer A",
    regions: ["south"],
    effectiveFrom: "2026-01-01",
    evidence: [{
        sourceId: definitionSource.sourceId,
        sourceRecordId: definitionSource.sourceRecordId,
        contentHash: hash
    }]
};

const station: LotteryStationCatalogueEntry = {
    schemaVersion: 1,
    stationId: "station-a",
    issuerId: "issuer-a",
    regionId: "south",
    legalName: "Station A Legal Identity",
    displayName: "Station A",
    timeZone: "Asia/Ho_Chi_Minh",
    effectiveFrom: "2026-01-01",
    evidence: [{
        sourceId: definitionSource.sourceId,
        sourceRecordId: definitionSource.sourceRecordId,
        contentHash: hash
    }]
};

function draw(
    drawId: string,
    stationId: string,
    drawDate: string,
    values: Readonly<Record<string, readonly string[]>> = {
        special: ["07", "09"],
        first: ["13"]
    }
): ConsensusDrawRecord {
    return {
        drawId,
        stationId,
        drawDate,
        status: "validated",
        validatedAt: drawDate + "T20:00:00.000Z",
        results: values,
        provenance: {
            totalSnapshotsCompared: 2,
            independentOriginsCount: 2,
            agreeingSourceIds: ["source-a", "source-b"],
            agreeingUpstreamOrigins: ["origin-a", "origin-b"],
            consensusHash: hash
        }
    };
}

function batch(): ConsensusBatchResult {
    return {
        validatedDraws: [
            draw("draw-a1", "station-a", "2026-11-28"),
            draw("draw-b1", "station-b", "2026-11-28"),
            draw("draw-a2", "station-a", "2026-11-29")
        ],
        quarantinedDraws: [],
        summary: {
            evaluatedDrawCount: 3,
            validatedDrawCount: 3,
            pendingDrawCount: 0,
            disputedDrawCount: 0
        }
    };
}

function configuration(
    overrides: Partial<ConsensusRegionalResearchConfiguration> = {}
): ConsensusRegionalResearchConfiguration {
    return {
        schemaVersion: 1,
        configurationId: "regional-research-configuration-1",
        configurationVersion: "1.0.0",
        datasetVersion: "consensus-dataset-v1",
        stationId: "station-a",
        tierIds: ["special", "first"],
        observationProjection: CONSENSUS_TWO_DIGIT_TIER_PROJECTION,
        method: { methodId: "symbolic-entropy", methodVersion: "1.0.0" },
        window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 2 },
        observationUnit: "tier-result",
        researchStage: "descriptive_measurement",
        ...overrides
    };
}

async function dataset(consensus = batch()) {
    return createConsensusResearchDataset("consensus-dataset-1", consensus);
}

async function bind(
    source: Awaited<ReturnType<typeof dataset>>,
    config = configuration(),
    selectedDefinition = definition,
    stationCatalogue: readonly LotteryStationCatalogueEntry[] = [station],
    sourceEvidenceRecords: readonly LotterySourceEvidenceRecord[] = [sourceEvidence],
    localDevFixture = false
) {
    return createConsensusRegionalResearchContext({
        dataset: source,
        definition: selectedDefinition,
        configuration: config,
        issuerCatalogue: [issuer],
        stationCatalogue,
        sourceEvidenceRecords,
        ...(localDevFixture ? { localDevFixture: true } : {})
    });
}

describe("createConsensusRegionalResearchContext", () => {
    it("binds an explicit station/tier scope to validated catalogues without reconstructing absent source metadata", async () => {
        const source = await dataset();
        const result = await bind(source);

        expect(result.context).toMatchObject({
            schemaVersion: 1,
            domain: "regional",
            scope: {
                lotteryTypeId: definition.lotteryTypeId,
                issuerId: definition.issuerId,
                issuanceId: definition.issuanceId,
                regionId: definition.regionId,
                definitionVersion: definition.version,
                stationId: "station-a",
                tierIds: ["first", "special"]
            },
            eligibleDrawCount: 2,
            windowObservationCount: 2,
            datasetIdentity: {
                datasetVersion: "consensus-dataset-v1",
                drawCount: 2,
                resultCount: 6,
                contentHash: source.contentHash
            }
        });
        expect(result.consensusEvidence.map(item => item.drawId)).toEqual(["draw-a1", "draw-a2"]);
        expect(result.consensusEvidence[0].consensusHash).toBe(hash);
        expect(result.configurationHash).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(result.definitionHash).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(result.catalogueHash).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(result.contextHash).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(result.context.completeness.limitations.join(" ")).toMatch(/two-digit tier projection/i);
    });

    it("keeps the consensus digest bound to the complete batch, not only the selected station", async () => {
        const source = await dataset();
        const changed = { ...source, contentHash: "sha256:" + "b".repeat(64) };

        await expect(bind(changed)).rejects.toThrow(/contentHash/i);
    });

    it("blocks datasets with pending or disputed consensus records", async () => {
        const source = batch();
        const blocked: ConsensusBatchResult = {
            ...source,
            quarantinedDraws: [{
                drawId: "draw-pending",
                stationId: "station-a",
                drawDate: "2026-11-27",
                status: "pending",
                reason: "INSUFFICIENT_INDEPENDENT_SOURCES",
                snapshots: [],
                independentOriginsCount: 1
            }],
            summary: {
                evaluatedDrawCount: 4,
                validatedDrawCount: 3,
                pendingDrawCount: 1,
                disputedDrawCount: 0
            }
        };

        await expect(bind(await dataset(blocked))).rejects.toThrow(/fully validated consensus batch/i);
    });

    it("rejects unknown tiers and invalid two-digit projected values", async () => {
        await expect(bind(await dataset(), configuration({ tierIds: ["unknown"] })))
            .rejects.toThrow(/tier/i);

        const source = batch();
        const malformed: ConsensusBatchResult = {
            ...source,
            validatedDraws: source.validatedDraws.map(item => item.drawId === "draw-a1"
                ? { ...item, results: { ...item.results, special: ["7", "09"] } }
                : item)
        };
        await expect(bind(await dataset(malformed))).rejects.toThrow(/two-digit categorical values/i);
    });

    it("rejects station scopes that are absent from the consensus batch", async () => {
        await expect(bind(await dataset(), configuration({ stationId: "station-missing" })))
            .rejects.toThrow(/selected station/i);
    });

    it("rejects an unregistered or inactive station instead of trusting an opaque station ID", async () => {
        const invalidStation = { ...station, stationId: "station-old", effectiveTo: "2026-11-27" };
        await expect(bind(await dataset(), configuration(), definition, [invalidStation]))
            .rejects.toThrow(/Station catalogue resolution failed/i);
    });

    it("rejects catalogue evidence that does not resolve to the exact immutable source hash", async () => {
        await expect(bind(
            await dataset(),
            configuration(),
            definition,
            [station],
            []
        )).rejects.toThrow(/catalogue evidence integrity/i);
    });

    it("accepts clearly marked synthetic secondary catalogue evidence only in Local/Dev", async () => {
        const source = await dataset();
        const secondaryEvidence = { ...sourceEvidence, authority: "secondary" as const };
        await expect(bind(
            source,
            configuration(),
            definition,
            [station],
            [secondaryEvidence]
        )).rejects.toThrow(/catalogue evidence integrity/i);

        const localDevBinding = await bind(
            source,
            configuration(),
            definition,
            [station],
            [secondaryEvidence],
            true
        );
        expect(localDevBinding.context.domain).toBe("regional");

        vi.stubEnv("DEV", false);
        try {
            await expect(bind(
                source,
                configuration(),
                definition,
                [station],
                [secondaryEvidence],
                true
            )).rejects.toThrow(/only in Vite development builds/i);
        } finally {
            vi.unstubAllEnvs();
        }
    });

    it("rejects ambiguous duplicate station dates instead of inventing an order", async () => {
        const source = batch();
        const ambiguous: ConsensusBatchResult = {
            ...source,
            validatedDraws: [
                ...source.validatedDraws,
                draw("draw-a3", "station-a", "2026-11-29")
            ],
            summary: {
                evaluatedDrawCount: 4,
                validatedDrawCount: 4,
                pendingDrawCount: 0,
                disputedDrawCount: 0
            }
        };
        await expect(bind(await dataset(ambiguous))).rejects.toThrow(/ambiguous/i);
    });

    it("rejects out-of-range windows and dates outside the selected definition", async () => {
        await expect(bind(
            await dataset(),
            configuration({ window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 3 } })
        )).rejects.toThrow(/window/i);

        const source = batch();
        const outsideRange: ConsensusBatchResult = {
            ...source,
            validatedDraws: source.validatedDraws.map(item => item.stationId === "station-a"
                ? { ...item, drawDate: "2027-01-01" }
                : item)
        };
        // Give the selected definition an explicit inclusive end date;
        // without effectiveTo, 2027 dates are not outside its declared range.
        await expect(bind(
            await dataset(outsideRange),
            configuration(),
            { ...definition, effectiveTo: "2026-12-31" }
        )).rejects.toThrow(/effective dates/i);
    });

    it("requires reconciled per-draw consensus provenance", async () => {
        const source = batch();
        const invalid: ConsensusBatchResult = {
            ...source,
            validatedDraws: source.validatedDraws.map(item => item.drawId === "draw-a1"
                ? { ...item, provenance: { ...item.provenance, independentOriginsCount: 3 } }
                : item)
        };
        await expect(bind(await dataset(invalid))).rejects.toThrow(/source provenance/i);
    });

    it("rejects a multi-station batch under a single-station definition", async () => {
        await expect(bind(await dataset(), configuration(), {
            ...definition,
            stationPolicy: "single"
        })).rejects.toThrow(/single-station definition/i);
    });
});
