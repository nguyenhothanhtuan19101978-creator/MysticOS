import type { RegionalLotteryDefinition } from "../contracts/RegionalLotteryContracts";
import type { LotteryIssuerCatalogueEntry, LotteryStationCatalogueEntry } from "../contracts/LotteryIssuerStationContracts";
import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import type { ConsensusDrawRecord } from "../ingestion/CrossSourceConsensusGate";
import type { ResearchMethodIdentity, ResearchWindowBoundary } from "../validation/ResearchEligibility";
import { validateRegionalLotteryDefinition } from "../validation/validateRegionalLotteryDefinition";
import { resolveLotteryIssuer, resolveLotteryStation, validateLotteryIssuerStationEvidenceIntegrity } from "../registry/LotteryIssuerStationRegistry";
import type { StructuralResearchStage, RegionalStructuralResearchContext } from "./StructuralResearchContext";
import { hashExperimentSnapshotPayload } from "./ImmutableSnapshotStore";
import type { ResearchPipelineDataset } from "./ResearchPipelineOrchestrator";

export const CONSENSUS_REGIONAL_RESEARCH_CONFIGURATION_VERSION = "1.0.0" as const;
export const CONSENSUS_REGIONAL_RESEARCH_POLICY_VERSION = "p5-consensus-regional-context-v1" as const;
export const CONSENSUS_TWO_DIGIT_TIER_PROJECTION = "consensus-two-digit-tier-results-v1" as const;

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;

export interface ConsensusRegionalResearchConfiguration {
    readonly schemaVersion: 1;
    readonly configurationId: string;
    readonly configurationVersion: typeof CONSENSUS_REGIONAL_RESEARCH_CONFIGURATION_VERSION;
    readonly datasetVersion: string;
    /** Explicit station selection; consensus records do not carry issuer/region identity. */
    readonly stationId: string;
    /** Explicit analysis tier selection; output is canonically sorted before hashing. */
    readonly tierIds: readonly string[];
    readonly observationProjection: typeof CONSENSUS_TWO_DIGIT_TIER_PROJECTION;
    readonly method: ResearchMethodIdentity;
    readonly window: ResearchWindowBoundary;
    readonly observationUnit: string;
    readonly researchStage: StructuralResearchStage;
}

export interface ConsensusRegionalResearchContextInput {
    readonly dataset: ResearchPipelineDataset;
    /** Independently reviewed, versioned definition; never inferred from consensus records. */
    readonly definition: RegionalLotteryDefinition;
    readonly configuration: ConsensusRegionalResearchConfiguration;
    readonly issuerCatalogue: readonly LotteryIssuerCatalogueEntry[];
    readonly stationCatalogue: readonly LotteryStationCatalogueEntry[];
    readonly sourceEvidenceRecords: readonly LotterySourceEvidenceRecord[];
    /** Synthetic secondary evidence is accepted only by an explicit Vite Local/Dev fixture call. */
    readonly localDevFixture?: boolean;
}

export interface ConsensusDrawEvidenceReference {
    readonly drawId: string;
    readonly stationId: string;
    readonly drawDate: string;
    readonly consensusHash: string;
    readonly totalSnapshotsCompared: number;
    readonly independentOriginsCount: number;
    readonly agreeingSourceIds: readonly string[];
    readonly agreeingUpstreamOrigins: readonly string[];
    readonly selectedTierResultCounts: Readonly<Record<string, number>>;
}

export interface ConsensusRegionalResearchContextBinding {
    readonly context: RegionalStructuralResearchContext;
    readonly configuration: ConsensusRegionalResearchConfiguration;
    readonly configurationHash: string;
    readonly definitionHash: string;
    readonly catalogueHash: string;
    readonly contextHash: string;
    /** Traceability references for the exact station-scoped consensus records. */
    readonly consensusEvidence: readonly ConsensusDrawEvidenceReference[];
}

function compareStableString(left: string, right: string): number {
    return left < right ? -1 : left > right ? 1 : 0;
}

function assertNonBlank(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function isRealLocalDate(value: unknown): value is string {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(value + "T00:00:00.000Z");
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function calendarDateGaps(dates: readonly string[]): RegionalStructuralResearchContext["completeness"]["calendarDateGaps"] {
    const gaps: { after: string; before: string; missingCalendarDays: number }[] = [];
    for (let index = 1; index < dates.length; index += 1) {
        const previousDay = Date.parse(dates[index - 1] + "T00:00:00.000Z");
        const currentDay = Date.parse(dates[index] + "T00:00:00.000Z");
        const difference = Math.round((currentDay - previousDay) / 86_400_000);
        if (difference > 1) {
            gaps.push({
                after: dates[index - 1],
                before: dates[index],
                missingCalendarDays: difference - 1
            });
        }
    }
    return gaps;
}

function validateConfiguration(
    input: ConsensusRegionalResearchConfiguration
): ConsensusRegionalResearchConfiguration {
    if (!input || input.schemaVersion !== 1 ||
        input.configurationVersion !== CONSENSUS_REGIONAL_RESEARCH_CONFIGURATION_VERSION) {
        throw new Error("Unsupported consensus regional research configuration schema or version.");
    }
    assertNonBlank(input.configurationId, "configurationId");
    assertNonBlank(input.datasetVersion, "datasetVersion");
    assertNonBlank(input.stationId, "stationId");
    assertNonBlank(input.method?.methodId, "method.methodId");
    assertNonBlank(input.method?.methodVersion, "method.methodVersion");
    assertNonBlank(input.observationUnit, "observationUnit");
    if (input.observationProjection !== CONSENSUS_TWO_DIGIT_TIER_PROJECTION) {
        throw new Error("An explicit supported two-digit consensus tier projection is required.");
    }
    if (!Array.isArray(input.tierIds) || input.tierIds.length === 0 ||
        input.tierIds.some(tierId => typeof tierId !== "string" || !tierId.trim()) ||
        new Set(input.tierIds).size !== input.tierIds.length) {
        throw new Error("Research configuration requires unique, non-empty explicit tier IDs.");
    }
    const stages: readonly string[] = [
        "descriptive_measurement",
        "exploratory",
        "null_testing",
        "walk_forward_testing",
        "replication"
    ];
    if (!stages.includes(input.researchStage)) {
        throw new Error("Research configuration contains an unsupported researchStage.");
    }
    if (!input.window || input.window.unit !== "eligible-draws" ||
        !Number.isSafeInteger(input.window.startInclusive) ||
        !Number.isSafeInteger(input.window.endExclusive) ||
        input.window.startInclusive < 0 ||
        input.window.endExclusive <= input.window.startInclusive) {
        throw new Error("Research configuration requires a non-empty eligible-draw window.");
    }

    return deepFreeze({
        schemaVersion: 1,
        configurationId: input.configurationId,
        configurationVersion: input.configurationVersion,
        datasetVersion: input.datasetVersion,
        stationId: input.stationId,
        tierIds: [...input.tierIds].sort(),
        observationProjection: input.observationProjection,
        method: { ...input.method },
        window: { ...input.window },
        observationUnit: input.observationUnit,
        researchStage: input.researchStage
    });
}

function deepFreeze<T>(value: T): T {
    if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
        for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
        Object.freeze(value);
    }
    return value;
}

function validateConsensusBatch(dataset: ResearchPipelineDataset): readonly ConsensusDrawRecord[] {
    if (!dataset || typeof dataset !== "object") {
        throw new Error("A consensus-backed research dataset is required.");
    }
    assertNonBlank(dataset.datasetId, "dataset.datasetId");
    if (!SHA256_PATTERN.test(dataset.contentHash ?? "")) {
        throw new Error("Consensus dataset contentHash must be a SHA-256 digest.");
    }
    const batch = dataset.consensus;
    if (!batch || !Array.isArray(batch.validatedDraws) ||
        !Array.isArray(batch.quarantinedDraws) || !batch.summary) {
        throw new Error("A complete consensus batch is required.");
    }
    const { summary, validatedDraws, quarantinedDraws } = batch;
    const counts = [
        summary.evaluatedDrawCount,
        summary.validatedDrawCount,
        summary.pendingDrawCount,
        summary.disputedDrawCount
    ];
    if (counts.some(value => !Number.isSafeInteger(value) || value < 0) ||
        summary.evaluatedDrawCount !== validatedDraws.length + quarantinedDraws.length ||
        summary.validatedDrawCount !== validatedDraws.length ||
        summary.pendingDrawCount !== quarantinedDraws.filter(draw => draw.status === "pending").length ||
        summary.disputedDrawCount !== quarantinedDraws.filter(draw => draw.status === "disputed").length) {
        throw new Error("Consensus summary counts do not reconcile with the supplied draw records.");
    }
    if (quarantinedDraws.length !== 0 || validatedDraws.length === 0 ||
        summary.evaluatedDrawCount !== validatedDraws.length ||
        summary.pendingDrawCount !== 0 || summary.disputedDrawCount !== 0) {
        throw new Error("Research context requires a fully validated consensus batch with no pending or disputed draws.");
    }

    return validatedDraws;
}

function validateConsensusDraw(
    draw: ConsensusDrawRecord,
    definition: RegionalLotteryDefinition,
    tierIds: readonly string[]
): ConsensusDrawEvidenceReference {
    assertNonBlank(draw.drawId, "consensus.drawId");
    assertNonBlank(draw.stationId, "consensus.stationId");
    if (draw.status !== "validated" || !isRealLocalDate(draw.drawDate) ||
        draw.drawDate < definition.effectiveFrom ||
        (definition.effectiveTo !== undefined && draw.drawDate > definition.effectiveTo)) {
        throw new Error("Consensus draw must be validated and fall within the selected definition's effective dates.");
    }

    const provenance = draw.provenance;
    if (!provenance || !SHA256_PATTERN.test(provenance.consensusHash ?? "") ||
        !Number.isSafeInteger(provenance.totalSnapshotsCompared) || provenance.totalSnapshotsCompared < 2 ||
        !Number.isSafeInteger(provenance.independentOriginsCount) ||
        provenance.independentOriginsCount < 2 ||
        provenance.independentOriginsCount > provenance.totalSnapshotsCompared ||
        !Array.isArray(provenance.agreeingSourceIds) ||
        provenance.agreeingSourceIds.length === 0 ||
        provenance.agreeingSourceIds.some(value => typeof value !== "string" || !value.trim()) ||
        new Set(provenance.agreeingSourceIds).size !== provenance.agreeingSourceIds.length ||
        !Array.isArray(provenance.agreeingUpstreamOrigins) ||
        provenance.agreeingUpstreamOrigins.length !== provenance.independentOriginsCount ||
        provenance.agreeingUpstreamOrigins.some(value => typeof value !== "string" || !value.trim()) ||
        new Set(provenance.agreeingUpstreamOrigins).size !== provenance.agreeingUpstreamOrigins.length) {
        throw new Error("Consensus draw must retain a valid hash and reconciled independent-source provenance.");
    }

    const definitionTiers = new Map(definition.prizeTiers.map(tier => [tier.tierId, tier] as const));
    const results = draw.results;
    if (!results || typeof results !== "object" || Array.isArray(results)) {
        throw new Error("Consensus draw results must be a tier-keyed object.");
    }
    for (const tierId of Object.keys(results)) {
        if (!definitionTiers.has(tierId)) {
            throw new Error("Consensus draw contains a tier absent from the selected regional definition: " + tierId);
        }
    }

    const selectedTierResultCounts: Record<string, number> = {};
    for (const tierId of tierIds) {
        const definitionTier = definitionTiers.get(tierId);
        const values = results[tierId];
        if (!definitionTier || !Array.isArray(values) ||
            values.length !== definitionTier.resultCount ||
            values.some(value => typeof value !== "string" || !/^\d{2}$/.test(value))) {
            throw new Error(
                "Selected tier " + tierId +
                " must match the definition result count and contain ordered two-digit categorical values."
            );
        }
        selectedTierResultCounts[tierId] = values.length;
    }

    return deepFreeze({
        drawId: draw.drawId,
        stationId: draw.stationId,
        drawDate: draw.drawDate,
        consensusHash: provenance.consensusHash.toLowerCase(),
        totalSnapshotsCompared: provenance.totalSnapshotsCompared,
        independentOriginsCount: provenance.independentOriginsCount,
        agreeingSourceIds: [...provenance.agreeingSourceIds],
        agreeingUpstreamOrigins: [...provenance.agreeingUpstreamOrigins],
        selectedTierResultCounts
    });
}

/**
 * Build a regional research context directly from the consensus gate's
 * two-digit tier projection. Missing lottery/issuer/issuance identity is taken
 * only from the explicitly supplied validated definition, never inferred from
 * a consensus draw. Original full prize strings and importedAt fields are not
 * reconstructed because they are absent from the consensus record contract.
 */
export async function createConsensusRegionalResearchContext(
    input: ConsensusRegionalResearchContextInput
): Promise<ConsensusRegionalResearchContextBinding> {
    if (!input || !input.dataset || !input.definition || !input.configuration) {
        throw new Error("Dataset, reviewed regional definition and research configuration are required.");
    }

    const configuration = validateConfiguration(input.configuration);
    const definitionResult = validateRegionalLotteryDefinition(input.definition);
    if (!definitionResult.valid) {
        throw new Error("Consensus research context rejected the regional definition: " +
            definitionResult.issues.map(issue => issue.code).join(", "));
    }
    const definition = definitionResult.value;
    const localDevFixture = input.localDevFixture === true && import.meta.env.DEV;
    if (input.localDevFixture === true && !import.meta.env.DEV) {
        throw new Error("Synthetic secondary definition evidence is available only in Vite development builds.");
    }
    const catalogueIntegrity = validateLotteryIssuerStationEvidenceIntegrity(
        input.issuerCatalogue,
        input.stationCatalogue,
        input.sourceEvidenceRecords,
        { allowSecondaryEvidenceForLocalDev: localDevFixture }
    );
    if (!catalogueIntegrity.valid) {
        throw new Error("Issuer/station catalogue evidence integrity failed: " +
            catalogueIntegrity.issues.map(issue => issue.code).join(", "));
    }
    const definitionSource = input.sourceEvidenceRecords.find(record =>
        record.sourceId === definition.definitionSource.sourceId &&
        record.sourceRecordId === definition.definitionSource.sourceRecordId
    );
    if (!definitionSource || definitionSource.contentHash !== definition.definitionSource.sourceHash ||
        (definitionSource.authority === "secondary" && !localDevFixture)) {
        throw new Error("Regional definition source must resolve to the exact immutable source evidence hash.");
    }
    const validatedDraws = validateConsensusBatch(input.dataset);

    const verifiedDatasetHash = await hashExperimentSnapshotPayload({
        schemaVersion: 1,
        datasetId: input.dataset.datasetId,
        consensus: input.dataset.consensus
    });
    if (verifiedDatasetHash.toLowerCase() !== input.dataset.contentHash.toLowerCase()) {
        throw new Error("Consensus research dataset contentHash does not match the complete consensus batch.");
    }

    if (definition.stationPolicy === "single" &&
        new Set(validatedDraws.map(draw => draw.stationId)).size > 1) {
        throw new Error("A single-station definition cannot be bound to a multi-station consensus batch.");
    }
    const knownTierIds = new Set(definition.prizeTiers.map(tier => tier.tierId));
    if (configuration.tierIds.some(tierId => !knownTierIds.has(tierId))) {
        throw new Error("Research configuration selects a tier absent from the regional definition.");
    }

    const scopedDraws = validatedDraws.filter(draw => draw.stationId === configuration.stationId);
    if (scopedDraws.length === 0) {
        throw new Error("No validated consensus draws exist for the explicitly selected station.");
    }

    const seenDrawIds = new Set<string>();
    const seenDates = new Set<string>();
    const consensusEvidence: ConsensusDrawEvidenceReference[] = [];
    let resultCount = 0;
    let previousDate: string | undefined;
    for (const draw of scopedDraws) {
        // Validate the draw's date against the selected definition before
        // evaluating station-level ordering constraints. An out-of-definition
        // date must not be masked by a duplicate-date error.
        const evidence = validateConsensusDraw(draw, definition, configuration.tierIds);
        if (seenDrawIds.has(draw.drawId)) {
            throw new Error("Selected station scope contains duplicate consensus draw IDs.");
        }
        if (seenDates.has(draw.drawDate)) {
            throw new Error("Selected station has multiple draws on one date; chronological order is ambiguous.");
        }
        if (previousDate !== undefined && draw.drawDate <= previousDate) {
            throw new Error("Selected station consensus draws must already be in strictly ascending date order.");
        }
        seenDrawIds.add(draw.drawId);
        seenDates.add(draw.drawDate);
        previousDate = draw.drawDate;

        const issuerResolution = resolveLotteryIssuer(catalogueIntegrity.value.issuers, {
            issuerId: definition.issuerId,
            regionId: definition.regionId,
            drawDate: draw.drawDate
        });
        if (!issuerResolution.valid) {
            throw new Error("Issuer catalogue resolution failed for draw " + draw.drawId + ": " +
                issuerResolution.issues.map(issue => issue.code).join(", "));
        }
        const stationResolution = resolveLotteryStation(catalogueIntegrity.value.stations, {
            stationId: configuration.stationId,
            issuerId: definition.issuerId,
            regionId: definition.regionId,
            drawDate: draw.drawDate
        });
        if (!stationResolution.valid) {
            throw new Error("Station catalogue resolution failed for draw " + draw.drawId + ": " +
                stationResolution.issues.map(issue => issue.code).join(", "));
        }
        if (stationResolution.value.timeZone !== definition.timeZone) {
            throw new Error("Resolved station timezone does not match the regional lottery definition.");
        }
        consensusEvidence.push(evidence);
        resultCount += Object.values(evidence.selectedTierResultCounts)
            .reduce((total, count) => total + count, 0);
    }

    if (configuration.window.endExclusive > scopedDraws.length) {
        throw new Error("Research window exceeds the explicit station-scoped validated draw count.");
    }

    const scope = {
        domain: "regional" as const,
        lotteryTypeId: definition.lotteryTypeId,
        issuerId: definition.issuerId,
        issuanceId: definition.issuanceId,
        regionId: definition.regionId,
        definitionVersion: definition.version,
        stationId: configuration.stationId,
        tierIds: [...configuration.tierIds]
    };
    const gaps = calendarDateGaps(scopedDraws.map(draw => draw.drawDate));
    const context: RegionalStructuralResearchContext = deepFreeze({
        schemaVersion: 1,
        domain: "regional",
        scope,
        symbolEncoding: {
            domain: "regional",
            kind: "exact-digit-string",
            preservesLeadingZeroes: true
        },
        observationOrdering: {
            domain: "regional",
            field: "drawDate",
            direction: "ascending",
            tieBreak: "none"
        },
        method: { ...configuration.method },
        window: { ...configuration.window },
        observationUnit: configuration.observationUnit,
        researchStage: configuration.researchStage,
        validationPolicyVersion: CONSENSUS_REGIONAL_RESEARCH_POLICY_VERSION,
        eligibleDrawCount: scopedDraws.length,
        windowObservationCount: configuration.window.endExclusive - configuration.window.startInclusive,
        datasetIdentity: {
            datasetVersion: configuration.datasetVersion,
            lotteryTypeId: definition.lotteryTypeId,
            issuerId: definition.issuerId,
            issuanceId: definition.issuanceId,
            regionId: definition.regionId,
            definitionVersion: definition.version,
            stationId: configuration.stationId,
            tierIds: [...configuration.tierIds],
            drawCount: scopedDraws.length,
            resultCount,
            contentHash: input.dataset.contentHash.toLowerCase()
        },
        completeness: {
            suppliedDrawCount: scopedDraws.length,
            eligibleDrawCount: scopedDraws.length,
            calendarDateGaps: gaps,
            limitations: [
                "The research input is the consensus gate's two-digit tier projection; original full prize strings are not reconstructed.",
                "The dataset hash covers the complete consensus batch; this context selects only the explicitly declared station and tiers.",
                "Per-draw consensus hashes and agreeing source identities are retained in the context binding; original source bytes are not embedded."
            ]
        }
    });

    const configurationHash = await hashExperimentSnapshotPayload(configuration);
    const definitionHash = await hashExperimentSnapshotPayload(definition);
    const catalogueHash = await hashExperimentSnapshotPayload({
        issuerCatalogue: [...catalogueIntegrity.value.issuers].sort((left, right) =>
            compareStableString(left.issuerId + "::" + left.effectiveFrom, right.issuerId + "::" + right.effectiveFrom)),
        stationCatalogue: [...catalogueIntegrity.value.stations].sort((left, right) =>
            compareStableString(
                left.stationId + "::" + left.issuerId + "::" + left.regionId + "::" + left.effectiveFrom,
                right.stationId + "::" + right.issuerId + "::" + right.regionId + "::" + right.effectiveFrom
            )),
        sourceEvidenceRecords: [...input.sourceEvidenceRecords].sort((left, right) =>
            compareStableString(left.sourceId + "::" + left.sourceRecordId, right.sourceId + "::" + right.sourceRecordId))
    });
    const contextHash = await hashExperimentSnapshotPayload(context);
    return deepFreeze({
        context,
        configuration,
        configurationHash,
        definitionHash,
        catalogueHash,
        contextHash,
        consensusEvidence
    });
}
