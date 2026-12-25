import type {
    LotteryIssuerCatalogueEntry,
    LotteryStationCatalogueEntry
} from "../contracts/LotteryIssuerStationContracts";
import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import type { RegionalLotteryDefinition } from "../contracts/RegionalLotteryContracts";
import {
    CrossSourceConsensusGate,
    type RawDrawSnapshot
} from "../ingestion/CrossSourceConsensusGate";
import type { CategoricalHMMParameters } from "./CategoricalHMM";
import {
    CONSENSUS_TWO_DIGIT_TIER_PROJECTION,
    createConsensusRegionalResearchContext
} from "./ConsensusRegionalResearchContext";
import { createConsensusResearchDataset } from "./ConsensusResearchDataset";
import { sha256CanonicalResearchValue } from "./DeterministicResearch";
import type { RegionalP3HMMParameterSet } from "./RegionalP3ProductionAdapter";
import { createRegionalP3ProductionAdapter } from "./RegionalP3ProductionAdapter";
import type { ResearchPipelineRunInput } from "./ResearchPipelineRunService";
import type {
    ResearchPipelineAdapters,
    ResearchPipelineDataset,
    ValidationStageEvidence
} from "./ResearchPipelineOrchestrator";
import { getP3ResearchScopeId } from "./P3MeasurementAdapterContract";

const LOCAL_DEV_DRAW_COUNT = 16;
const LOCAL_DEV_STATION_ID = "station-local-dev";
const LOCAL_DEV_TIER_IDS = ["special", "first"] as const;
const LOCAL_DEV_DATABASE_PROFILE = "mystic-number-lab-local-dev";

function twoDigit(value: number): string {
    return String(value % 100).padStart(2, "0");
}

async function createLocalDevConsensusDataset(): Promise<ResearchPipelineDataset> {
    const snapshots: RawDrawSnapshot[] = [];
    for (let index = 0; index < LOCAL_DEV_DRAW_COUNT; index += 1) {
        const drawDate = new Date(Date.UTC(2026, 10, index + 1)).toISOString().slice(0, 10);
        const drawId = "local-dev-draw-" + String(index + 1).padStart(2, "0");
        const tierTwoDigitResults = {
            special: [twoDigit(index * 7 + 3), twoDigit(index * 13 + 11)],
            first: [twoDigit(index * 17 + 19), twoDigit(index * 23 + 29)]
        };

        for (const source of [
            { sourceId: "local-dev-source-a", upstreamOriginId: "local-dev-origin-a", trustTier: "primary" as const },
            { sourceId: "local-dev-source-b", upstreamOriginId: "local-dev-origin-b", trustTier: "secondary" as const }
        ]) {
            const base = {
                snapshotId: drawId + ":" + source.sourceId,
                drawId,
                stationId: LOCAL_DEV_STATION_ID,
                drawDate,
                source,
                fetchedAt: drawDate + "T20:15:00.000Z",
                tierTwoDigitResults
            };
            snapshots.push({
                ...base,
                rawChecksum: await sha256CanonicalResearchValue(base)
            });
        }
    }

    const consensus = await new CrossSourceConsensusGate().evaluate(
        snapshots,
        {
            minIndependentOrigins: 2,
            requiredTierIds: LOCAL_DEV_TIER_IDS,
            strictOrderWithinTier: true
        },
        "2026-11-30T00:00:00.000Z"
    );
    return createConsensusResearchDataset("mnl-local-dev-consensus-demo-v1", consensus);
}

async function createLocalDevContext(dataset: ResearchPipelineDataset) {
    const sourcePayload = {
        profile: LOCAL_DEV_DATABASE_PROFILE,
        document: "Synthetic Local/Dev research-definition fixture",
        version: "1.0.0"
    };
    const sourceHash = await sha256CanonicalResearchValue(sourcePayload);
    const definitionSource = {
        sourceId: "local-dev-definition-source",
        sourceRecordId: "local-dev-definition-record-v1",
        sourceHash,
        sourceUrl: "https://local-dev.invalid/mystic-number-lab/definition"
    };

    const definition: RegionalLotteryDefinition = {
        schemaVersion: 1,
        lotteryTypeId: "mnl-local-dev-lottery",
        issuerId: "issuer-local-dev",
        issuanceId: "issuance-local-dev",
        regionId: "local-dev-region",
        version: "1.0.0",
        effectiveFrom: "2026-01-01",
        displayName: "Mystic Number Lab Local/Dev fixture",
        timeZone: "Asia/Ho_Chi_Minh",
        stationPolicy: "single",
        definitionSource,
        prizeTiers: [
            { tierId: "special", displayName: "Special (Local/Dev)", digitLength: 5, resultCount: 2 },
            { tierId: "first", displayName: "First (Local/Dev)", digitLength: 3, resultCount: 2 }
        ]
    };

    const sourceEvidenceRecords: readonly LotterySourceEvidenceRecord[] = [{
        schemaVersion: 1,
        sourceId: definitionSource.sourceId,
        sourceRecordId: definitionSource.sourceRecordId,
        sourceVersion: "1.0.0",
        publisherId: "mnl-local-dev-fixture",
        authority: "secondary",
        title: "Synthetic Local/Dev definition fixture; not production evidence",
        sourceUrl: definitionSource.sourceUrl,
        contentHash: sourceHash,
        retrievedAt: "2026-11-01T00:00:00.000Z",
        mediaType: "application/json",
        language: "en"
    }];
    const evidenceReference = [{
        sourceId: definitionSource.sourceId,
        sourceRecordId: definitionSource.sourceRecordId,
        contentHash: sourceHash
    }];
    const issuerCatalogue: readonly LotteryIssuerCatalogueEntry[] = [{
        schemaVersion: 1,
        issuerId: definition.issuerId,
        legalName: "Local/Dev fixture issuer",
        displayName: "Local/Dev fixture issuer",
        regions: [definition.regionId],
        effectiveFrom: definition.effectiveFrom,
        evidence: evidenceReference
    }];
    const stationCatalogue: readonly LotteryStationCatalogueEntry[] = [{
        schemaVersion: 1,
        stationId: LOCAL_DEV_STATION_ID,
        issuerId: definition.issuerId,
        regionId: definition.regionId,
        legalName: "Local/Dev fixture station",
        displayName: "Local/Dev fixture station",
        timeZone: definition.timeZone,
        effectiveFrom: definition.effectiveFrom,
        evidence: evidenceReference
    }];

    return createConsensusRegionalResearchContext({
        dataset,
        definition,
        configuration: {
            schemaVersion: 1,
            configurationId: "mnl-local-dev-configuration-v1",
            configurationVersion: "1.0.0",
            datasetVersion: "mnl-local-dev-consensus-v1",
            stationId: LOCAL_DEV_STATION_ID,
            tierIds: LOCAL_DEV_TIER_IDS,
            observationProjection: CONSENSUS_TWO_DIGIT_TIER_PROJECTION,
            method: { methodId: "composite-structural-index-v1", methodVersion: "1.0.0" },
            window: {
                unit: "eligible-draws",
                startInclusive: 0,
                endExclusive: LOCAL_DEV_DRAW_COUNT
            },
            observationUnit: "tier-result",
            researchStage: "descriptive_measurement"
        },
        issuerCatalogue,
        stationCatalogue,
        sourceEvidenceRecords,
        localDevFixture: true
    });
}

async function createLocalDevP3Adapter() {
    const emissions = Array.from({ length: 100 }, () => 0.01);
    const parameters: CategoricalHMMParameters = {
        initialProbabilities: [0.6, 0.4],
        transitionMatrix: [[0.8, 0.2], [0.3, 0.7]],
        emissionMatrix: [[...emissions], [...emissions]]
    };
    const parameterSets: RegionalP3HMMParameterSet[] = [];
    for (const tierId of LOCAL_DEV_TIER_IDS) {
        parameterSets.push({
            stationId: LOCAL_DEV_STATION_ID,
            tierId,
            parameterSetId: "mnl-local-dev-hmm-" + tierId,
            parameterSetVersion: "1.0.0",
            parameterSetHash: await sha256CanonicalResearchValue(parameters),
            parameters
        });
    }

    return createRegionalP3ProductionAdapter({
        adapterId: "mnl-local-dev-regional-p3",
        adapterVersion: "1.0.0",
        hmmParameterSets: parameterSets,
        tirConfiguration: {
            gate: {
                gateId: "mnl-local-dev-p3-not-scored",
                gateVersion: "1.0.0",
                minimumZScore: 2
            },
            aggregation: { method: "gated-geometric-mean", version: "1.0.0" }
        }
    });
}

function createNotRunP4Evidence(
    stage: string,
    dataset: ResearchPipelineDataset,
    context: Parameters<ResearchPipelineAdapters["runNullValidation"]>[1]
): ValidationStageEvidence {
    return {
        passed: false,
        artifact: {
            executionProfile: "local-dev",
            stage,
            status: "not-run",
            reason: "P4 statistical configuration is intentionally not supplied by the Local/Dev descriptive profile."
        },
        provenance: {
            datasetContentHash: dataset.contentHash,
            scopeId: getP3ResearchScopeId(context),
            window: context.window
        },
        limitations: ["P4 validation was not executed; this Local/Dev run reports descriptive P3 output only."]
    };
}

/**
 * Explicit Local/Dev-only composition. Its deterministic input is synthetic and
 * isolated from the production IndexedDB database. It exercises consensus,
 * context binding, real P3 measurement, run persistence and result snapshots.
 * P4 is recorded as not-run rather than represented by fabricated validation.
 */
export async function createMysticNumberLabLocalDevRun(): Promise<{
    readonly input: ResearchPipelineRunInput;
    readonly dataset: ResearchPipelineDataset;
    readonly adapters: ResearchPipelineAdapters;
}> {
    const dataset = await createLocalDevConsensusDataset();
    const binding = await createLocalDevContext(dataset);
    const p3Adapter = await createLocalDevP3Adapter();
    const dependencyLockHash = await sha256CanonicalResearchValue({
        profile: LOCAL_DEV_DATABASE_PROFILE,
        execution: "vite-local-dev",
        runtime: "mystic-number-lab-research"
    });
    const createdAt = new Date().toISOString();
    const randomId = globalThis.crypto?.randomUUID?.() ??
        Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
    const input: ResearchPipelineRunInput = {
        schemaVersion: 1,
        runId: "mnl-local-dev-" + randomId,
        experimentId: "mnl-local-dev-descriptive-demo",
        status: "queued",
        createdAt,
        dataset: {
            datasetVersion: binding.configuration.datasetVersion,
            lotteryTypeId: binding.context.scope.lotteryTypeId,
            regionId: binding.context.scope.regionId,
            definitionVersion: binding.context.scope.definitionVersion,
            drawCount: binding.context.eligibleDrawCount,
            contentHash: dataset.contentHash
        },
        codeVersion: {
            gitSha: "0000000000000000000000000000000000000000",
            applicationVersion: "local-dev"
        },
        runtime: {
            runtimeName: "browser-local-dev",
            runtimeVersion: "vite-development",
            dependencyLockHash
        },
        configuration: {
            window: binding.context.window,
            methods: [{ methodId: binding.context.method.methodId, methodVersion: binding.context.method.methodVersion }],
            nullModels: [],
            hypothesis: { hypothesisId: "local-dev-descriptive-only", hypothesisVersion: "1.0.0" }
        }
    };

    const adapters: ResearchPipelineAdapters = {
        buildContext: async () => binding.context,
        runP3Measurements: input => p3Adapter.run(input),
        runNullValidation: async (source, context) =>
            createNotRunP4Evidence("p4_null_validation", source, context),
        runWalkForwardValidation: async (source, context) =>
            createNotRunP4Evidence("p4_walk_forward_validation", source, context),
        runConformalValidation: async (source, context) =>
            createNotRunP4Evidence("p4_conformal_validation", source, context)
    };

    return { input, dataset, adapters };
}
