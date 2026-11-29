import type { DatasetIdentity } from "./DatasetIdentity";
import type { LotteryDefinition } from "../contracts/MysticNumberLabContracts";
import type { RegionalLotteryDefinition, VietnameseLotteryRegion } from "../contracts/RegionalLotteryContracts";

export interface RegionalDatasetIdentity {
    readonly datasetVersion: string;
    readonly lotteryTypeId: string;
    readonly issuerId: string;
    readonly issuanceId: string;
    readonly regionId: VietnameseLotteryRegion;
    readonly definitionVersion: string;
    readonly drawCount: number;
    readonly resultCount: number;
    readonly contentHash: string;
}

export interface ResearchMetric<TData = unknown> {
    readonly methodId: string;
    readonly methodVersion: string;
    readonly sampleSize: number;
    readonly observationUnit: string;
    readonly assumptions: readonly string[];
    readonly limitations: readonly string[];
    readonly data: TData;
}

export interface GenericResearchScope {
    readonly lotteryTypeId: string;
    readonly regionId: string;
    readonly definitionVersion: string;
}

export interface RegionalResearchScope {
    readonly lotteryTypeId: string;
    readonly issuerId: string;
    readonly issuanceId: string;
    readonly regionId: VietnameseLotteryRegion;
    readonly definitionVersion: string;
    readonly stationId?: string;
    readonly tierIds: readonly string[];
}

export interface GenericResearchResultEnvelope<TData = unknown> {
    readonly schemaVersion: 1;
    readonly domain: "generic";
    readonly datasetIdentity: DatasetIdentity;
    readonly scope: GenericResearchScope;
    readonly metrics: readonly ResearchMetric<TData>[];
    readonly assumptions: readonly string[];
    readonly limitations: readonly string[];
}

export interface RegionalResearchResultEnvelope<TData = unknown> {
    readonly schemaVersion: 1;
    readonly domain: "regional";
    readonly datasetIdentity: RegionalDatasetIdentity;
    readonly scope: RegionalResearchScope;
    readonly metrics: readonly ResearchMetric<TData>[];
    readonly assumptions: readonly string[];
    readonly limitations: readonly string[];
}

const HISTORICAL_LIMITATION = "Descriptive historical results do not predict future outcomes or establish a betting edge.";

function requireText(value: string, field: string): void {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function validateMetrics<TData>(metrics: readonly ResearchMetric<TData>[]): ResearchMetric<TData>[] {
    if (!Array.isArray(metrics) || metrics.length === 0) {
        throw new Error("At least one research metric is required.");
    }

    return metrics.map((metric, index) => {
        const prefix = "metrics[" + index + "].";
        requireText(metric.methodId, prefix + "methodId");
        requireText(metric.methodVersion, prefix + "methodVersion");
        requireText(metric.observationUnit, prefix + "observationUnit");
        if (!Number.isSafeInteger(metric.sampleSize) || metric.sampleSize < 0) {
            throw new Error(prefix + "sampleSize must be a non-negative safe integer.");
        }
        if (!Array.isArray(metric.assumptions) || metric.assumptions.length === 0 ||
            metric.assumptions.some(item => typeof item !== "string" || !item.trim())) {
            throw new Error(prefix + "assumptions must contain non-empty descriptions.");
        }
        if (!Array.isArray(metric.limitations) || metric.limitations.length === 0 ||
            metric.limitations.some(item => typeof item !== "string" || !item.trim())) {
            throw new Error(prefix + "limitations must contain non-empty descriptions.");
        }
        return {
            ...metric,
            assumptions: [...metric.assumptions],
            limitations: [...metric.limitations]
        };
    });
}

function validateGenericIdentity(identity: DatasetIdentity, scope: GenericResearchScope): void {
    requireText(identity.datasetVersion, "datasetIdentity.datasetVersion");
    requireText(identity.contentHash, "datasetIdentity.contentHash");
    if (!Number.isSafeInteger(identity.drawCount) || identity.drawCount < 0) {
        throw new Error("datasetIdentity.drawCount must be a non-negative safe integer.");
    }
    if (identity.lotteryTypeId !== scope.lotteryTypeId ||
        identity.regionId !== scope.regionId ||
        identity.definitionVersion !== scope.definitionVersion) {
        throw new Error("Generic dataset identity does not match the declared research scope.");
    }
}

function validateRegionalIdentity(
    identity: RegionalDatasetIdentity,
    definition: RegionalLotteryDefinition
): void {
    requireText(identity.datasetVersion, "datasetIdentity.datasetVersion");
    requireText(identity.contentHash, "datasetIdentity.contentHash");
    if (!Number.isSafeInteger(identity.drawCount) || identity.drawCount < 0 ||
        !Number.isSafeInteger(identity.resultCount) || identity.resultCount < 0) {
        throw new Error("Regional dataset drawCount and resultCount must be non-negative safe integers.");
    }
    if (identity.lotteryTypeId !== definition.lotteryTypeId ||
        identity.issuerId !== definition.issuerId ||
        identity.issuanceId !== definition.issuanceId ||
        identity.regionId !== definition.regionId ||
        identity.definitionVersion !== definition.version) {
        throw new Error("Regional dataset identity does not match the selected definition scope.");
    }
}

/**
 * Packages metrics computed from a generic DrawRecord dataset.
 * Its identity type is intentionally distinct from the regional identity type.
 */
export function createGenericResearchResultEnvelope<TData>(input: {
    readonly datasetIdentity: DatasetIdentity;
    readonly scope: GenericResearchScope;
    readonly metrics: readonly ResearchMetric<TData>[];
}): GenericResearchResultEnvelope<TData> {
    validateGenericIdentity(input.datasetIdentity, input.scope);
    const metrics = validateMetrics(input.metrics);
    return {
        schemaVersion: 1,
        domain: "generic",
        datasetIdentity: { ...input.datasetIdentity },
        scope: { ...input.scope },
        metrics,
        assumptions: [...new Set(metrics.flatMap(metric => metric.assumptions))],
        limitations: [...new Set([...metrics.flatMap(metric => metric.limitations), HISTORICAL_LIMITATION])]
    };
}

/**
 * Packages metrics computed from regional prize-result records. Issuer,
 * issuance, station and tier dimensions remain explicit; prize values in
 * metric data are retained as strings, including leading zeroes.
 */
export function createRegionalResearchResultEnvelope<TData>(input: {
    readonly definition: RegionalLotteryDefinition;
    readonly datasetIdentity: RegionalDatasetIdentity;
    readonly stationId?: string;
    readonly tierIds: readonly string[];
    readonly metrics: readonly ResearchMetric<TData>[];
}): RegionalResearchResultEnvelope<TData> {
    const { definition, datasetIdentity, stationId, tierIds } = input;
    validateRegionalIdentity(datasetIdentity, definition);

    if (definition.stationPolicy === "multiple" && (!stationId || !stationId.trim())) {
        throw new Error("An explicit stationId is required for a multi-station regional definition.");
    }
    if (stationId !== undefined) requireText(stationId, "stationId");
    if (!Array.isArray(tierIds) || tierIds.length === 0) {
        throw new Error("An explicit non-empty tierIds scope is required.");
    }
    if (new Set(tierIds).size !== tierIds.length) {
        throw new Error("tierIds must not contain duplicates.");
    }
    const knownTierIds = new Set(definition.prizeTiers.map(tier => tier.tierId));
    for (const tierId of tierIds) {
        requireText(tierId, "tierId");
        if (!knownTierIds.has(tierId)) throw new Error("Unknown tier in regional research scope: " + tierId);
    }

    const metrics = validateMetrics(input.metrics);
    return {
        schemaVersion: 1,
        domain: "regional",
        datasetIdentity: { ...datasetIdentity },
        scope: {
            lotteryTypeId: definition.lotteryTypeId,
            issuerId: definition.issuerId,
            issuanceId: definition.issuanceId,
            regionId: definition.regionId,
            definitionVersion: definition.version,
            ...(stationId === undefined ? {} : { stationId }),
            tierIds: [...tierIds]
        },
        metrics,
        assumptions: [...new Set(metrics.flatMap(metric => metric.assumptions))],
        limitations: [...new Set([...metrics.flatMap(metric => metric.limitations), HISTORICAL_LIMITATION])]
    };
}
