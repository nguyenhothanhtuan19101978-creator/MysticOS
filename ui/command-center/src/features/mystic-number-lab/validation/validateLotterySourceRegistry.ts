import type { LotterySourceRegistryEntry, LotterySourceFamily } from "../contracts/LotterySourceRegistryContracts";
import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import type { VietnameseLotteryRegion } from "../contracts/RegionalLotteryContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";
import { validateLotterySourceEvidenceRegistry } from "../registry/LotterySourceEvidenceRegistry";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const REGIONS: readonly VietnameseLotteryRegion[] = ["north", "central", "south"];
const FAMILIES: readonly LotterySourceFamily[] = ["primary_official", "official_regional", "secondary", "mirror", "syndicated"];

function isDate(value: unknown): value is string {
    if (typeof value !== "string" || !DATE.test(value)) return false;
    const parsed = new Date(value + "T00:00:00.000Z");
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function issue(code: string, path: string, message: string): ValidationIssue {
    return { code, path, message, severity: "error" };
}

function validateEntry(value: unknown): ValidationResult<LotterySourceRegistryEntry> {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return validationFailure([issue("LOTTERY_SOURCE_REGISTRY_ENTRY_NOT_OBJECT", "$", "Source registry entry must be an object.")]);
    }
    const record = value as Record<string, unknown>;
    const issues: ValidationIssue[] = [];
    if (record.schemaVersion !== 1) issues.push(issue("UNSUPPORTED_LOTTERY_SOURCE_REGISTRY_SCHEMA", "schemaVersion", "Only source registry schema version 1 is supported."));
    for (const field of ["sourceId", "publisherId", "independenceGroupId"] as const) {
        if (typeof record[field] !== "string" || !ID.test(record[field] as string)) {
            issues.push(issue("INVALID_LOTTERY_SOURCE_REGISTRY_ID", field, field + " must be a stable identifier."));
        }
    }
    if (!["regulator", "official_issuer", "official_regional_council", "secondary"].includes(String(record.authority))) {
        issues.push(issue("INVALID_LOTTERY_SOURCE_REGISTRY_AUTHORITY", "authority", "authority must identify a regulator, official issuer, official regional council or secondary source."));
    }
    if (!FAMILIES.includes(record.sourceFamily as LotterySourceFamily)) {
        issues.push(issue("INVALID_LOTTERY_SOURCE_FAMILY", "sourceFamily", "sourceFamily is not supported."));
    }
    try {
        const url = new URL(String(record.canonicalUrl));
        if (typeof record.canonicalUrl !== "string" || url.protocol !== "https:" || !url.hostname || url.username || url.password) throw new Error("Invalid URL");
    } catch {
        issues.push(issue("INVALID_LOTTERY_SOURCE_CANONICAL_URL", "canonicalUrl", "canonicalUrl must be HTTPS and must not contain embedded credentials."));
    }
    if (!Array.isArray(record.upstreamSourceIds) ||
        record.upstreamSourceIds.some(id => typeof id !== "string" || !ID.test(id)) ||
        new Set(record.upstreamSourceIds).size !== record.upstreamSourceIds.length) {
        issues.push(issue("INVALID_LOTTERY_SOURCE_UPSTREAM_IDS", "upstreamSourceIds", "upstreamSourceIds must contain unique stable source identifiers."));
    }
    if (!Array.isArray(record.supportedRegions) || record.supportedRegions.length === 0 ||
        record.supportedRegions.some(region => !REGIONS.includes(region as VietnameseLotteryRegion)) ||
        new Set(record.supportedRegions).size !== record.supportedRegions.length) {
        issues.push(issue("INVALID_LOTTERY_SOURCE_REGIONS", "supportedRegions", "supportedRegions must contain unique supported regions."));
    }
    if (!Array.isArray(record.supportedStationIds) ||
        record.supportedStationIds.some(id => typeof id !== "string" || !ID.test(id)) ||
        new Set(record.supportedStationIds).size !== record.supportedStationIds.length) {
        issues.push(issue("INVALID_LOTTERY_SOURCE_STATION_IDS", "supportedStationIds", "supportedStationIds must contain unique stable station identifiers."));
    }
    if (!["public", "licensed", "permission_required", "unknown"].includes(String(record.accessPolicy))) {
        issues.push(issue("INVALID_LOTTERY_SOURCE_ACCESS_POLICY", "accessPolicy", "accessPolicy is not supported."));
    }
    if (!["draft", "pending_review", "approved", "suspended", "retired"].includes(String(record.reviewStatus))) {
        issues.push(issue("INVALID_LOTTERY_SOURCE_REVIEW_STATUS", "reviewStatus", "reviewStatus is not supported."));
    }
    if (!isDate(record.effectiveFrom)) issues.push(issue("INVALID_LOTTERY_SOURCE_REGISTRY_EFFECTIVE_FROM", "effectiveFrom", "effectiveFrom must be a real YYYY-MM-DD date."));
    if (record.effectiveTo !== undefined && !isDate(record.effectiveTo)) issues.push(issue("INVALID_LOTTERY_SOURCE_REGISTRY_EFFECTIVE_TO", "effectiveTo", "effectiveTo must be a real YYYY-MM-DD date."));
    if (isDate(record.effectiveFrom) && isDate(record.effectiveTo) && record.effectiveTo < record.effectiveFrom) {
        issues.push(issue("LOTTERY_SOURCE_REGISTRY_EFFECTIVE_RANGE_INVALID", "effectiveTo", "effectiveTo must not be earlier than effectiveFrom."));
    }
    if (!Array.isArray(record.reviewEvidence)) {
        issues.push(issue("INVALID_LOTTERY_SOURCE_REVIEW_EVIDENCE", "reviewEvidence", "reviewEvidence must be an array."));
    } else {
        const seen = new Set<string>();
        record.reviewEvidence.forEach((item, index) => {
            const path = "reviewEvidence[" + index + "]";
            if (!item || typeof item !== "object" || Array.isArray(item)) {
                issues.push(issue("INVALID_LOTTERY_SOURCE_REVIEW_EVIDENCE_REFERENCE", path, "Review evidence reference must be an object."));
                return;
            }
            const ref = item as Record<string, unknown>;
            if (typeof ref.sourceId !== "string" || !ID.test(ref.sourceId) ||
                typeof ref.sourceRecordId !== "string" || !ID.test(ref.sourceRecordId)) {
                issues.push(issue("INVALID_LOTTERY_SOURCE_REVIEW_EVIDENCE_ID", path, "Review evidence must identify a source and immutable snapshot."));
            }
            if (typeof ref.contentHash !== "string" || !/^sha256:[a-f0-9]{64}$/.test(ref.contentHash)) {
                issues.push(issue("INVALID_LOTTERY_SOURCE_REVIEW_EVIDENCE_HASH", path + ".contentHash", "Review evidence must include a SHA-256 hash."));
            }
            const key = String(ref.sourceId) + "::" + String(ref.sourceRecordId);
            if (seen.has(key)) issues.push(issue("DUPLICATE_LOTTERY_SOURCE_REVIEW_EVIDENCE", path, "Review evidence references must be unique."));
            seen.add(key);
        });
    }
    if (record.reviewStatus === "approved" && Array.isArray(record.reviewEvidence) && record.reviewEvidence.length === 0) {
        issues.push(issue("APPROVED_LOTTERY_SOURCE_REQUIRES_EVIDENCE", "reviewEvidence", "An approved source requires at least one immutable review evidence reference."));
    }
    const authority = record.authority;
    const family = record.sourceFamily;
    if (family === "primary_official" && (authority === "secondary" || (Array.isArray(record.upstreamSourceIds) && record.upstreamSourceIds.length > 0))) {
        issues.push(issue("INVALID_PRIMARY_OFFICIAL_SOURCE_LINEAGE", "sourceFamily", "A primary official source cannot be secondary or derive from another registered source."));
    }
    if (family === "official_regional" && !["official_regional_council", "regulator"].includes(String(authority))) {
        issues.push(issue("INVALID_OFFICIAL_REGIONAL_SOURCE_AUTHORITY", "authority", "An official regional source must be published by an official regional council or regulator."));
    }
    if (["secondary", "mirror", "syndicated"].includes(String(family)) && authority !== "secondary") {
        issues.push(issue("INVALID_SECONDARY_SOURCE_AUTHORITY", "authority", "Secondary, mirror and syndicated sources must use secondary authority."));
    }
    if (["mirror", "syndicated"].includes(String(family)) && Array.isArray(record.upstreamSourceIds) && record.upstreamSourceIds.length === 0) {
        issues.push(issue("LOTTERY_SOURCE_UPSTREAM_REQUIRED", "upstreamSourceIds", "Mirror and syndicated sources must identify at least one upstream source."));
    }
    if (issues.length) return validationFailure(issues);
    return validationSuccess(value as LotterySourceRegistryEntry);
}

/** Validates identity, effective periods, authority, source lineage and independence groups. */
export function validateLotterySourceRegistry(
    entries: unknown,
    evidenceRecords: readonly LotterySourceEvidenceRecord[] = []
): ValidationResult<readonly LotterySourceRegistryEntry[]> {
    if (!Array.isArray(entries)) return validationFailure([issue("LOTTERY_SOURCE_REGISTRY_NOT_ARRAY", "$", "Source registry must be an array.")]);
    const issues: ValidationIssue[] = [];
    const valid: LotterySourceRegistryEntry[] = [];
    entries.forEach((entry, index) => {
        const result = validateEntry(entry);
        if (!result.valid) result.issues.forEach(item => issues.push({ ...item, path: "sources[" + index + "]." + item.path }));
        else valid.push(result.value);
    });
    if (issues.length) return validationFailure(issues);

    const byId = new Map<string, LotterySourceRegistryEntry>();
    for (const entry of valid) {
        const existing = byId.get(entry.sourceId);
        if (!existing) byId.set(entry.sourceId, entry);
        else if (existing.sourceFamily !== entry.sourceFamily ||
            existing.authority !== entry.authority ||
            existing.independenceGroupId !== entry.independenceGroupId ||
            existing.upstreamSourceIds.join("|") !== entry.upstreamSourceIds.join("|")) {
            issues.push(issue("LOTTERY_SOURCE_IDENTITY_LINEAGE_CHANGED", "sources." + entry.sourceId, "Source lineage, authority family and independence group are stable identity attributes; create a new sourceId to change them."));
        }
    }
    const graph = new Map<string, readonly string[]>();
    for (const entry of valid) {
        graph.set(entry.sourceId, entry.upstreamSourceIds);
        for (const upstreamId of entry.upstreamSourceIds) {
            if (upstreamId === entry.sourceId) issues.push(issue("LOTTERY_SOURCE_SELF_REFERENCE", "sources." + entry.sourceId + ".upstreamSourceIds", "A source cannot depend on itself."));
            else if (!byId.has(upstreamId)) issues.push(issue("LOTTERY_SOURCE_UPSTREAM_NOT_FOUND", "sources." + entry.sourceId + ".upstreamSourceIds", "Every upstream source must exist in the same registry."));
        }
        if (entry.sourceFamily === "mirror" || entry.sourceFamily === "syndicated") {
            const upstream = entry.upstreamSourceIds.map(id => byId.get(id)).filter((item): item is LotterySourceRegistryEntry => item !== undefined);
            if (upstream.length > 0 && upstream.some(item => item.independenceGroupId !== entry.independenceGroupId)) {
                issues.push(issue("LOTTERY_SOURCE_INDEPENDENCE_GROUP_MISMATCH", "sources." + entry.sourceId + ".independenceGroupId", "A mirror or syndicated source must share its upstream source independence group."));
            }
        }
        if (entry.reviewStatus === "approved") {
            const evidenceRegistry = validateLotterySourceEvidenceRegistry(evidenceRecords);
            if (!evidenceRegistry.valid) {
                issues.push(...evidenceRegistry.issues.map(item => ({ ...item, path: "evidenceRecords." + item.path })));
            } else {
                for (const reference of entry.reviewEvidence) {
                    const snapshot = evidenceRegistry.value.find(item =>
                        item.sourceId === reference.sourceId &&
                        item.sourceRecordId === reference.sourceRecordId &&
                        item.contentHash === reference.contentHash
                    );
                    if (!snapshot) issues.push(issue("LOTTERY_SOURCE_REVIEW_EVIDENCE_NOT_FOUND", "sources." + entry.sourceId + ".reviewEvidence", "Approved source review evidence must resolve to an exact immutable evidence snapshot and hash."));
                }
            }
        }
    }

    const visiting = new Set<string>();
    const visited = new Set<string>();
    const visit = (sourceId: string): void => {
        if (visited.has(sourceId)) return;
        if (visiting.has(sourceId)) {
            issues.push(issue("LOTTERY_SOURCE_LINEAGE_CYCLE", "sources." + sourceId + ".upstreamSourceIds", "Source lineage must be acyclic."));
            return;
        }
        visiting.add(sourceId);
        for (const upstreamId of graph.get(sourceId) ?? []) if (byId.has(upstreamId)) visit(upstreamId);
        visiting.delete(sourceId);
        visited.add(sourceId);
    };
    for (const entry of valid) visit(entry.sourceId);

    for (let i = 0; i < valid.length; i++) {
        for (let j = i + 1; j < valid.length; j++) {
            const left = valid[i], right = valid[j];
            if (left.sourceId === right.sourceId &&
                left.effectiveFrom <= (right.effectiveTo ?? "9999-12-31") &&
                right.effectiveFrom <= (left.effectiveTo ?? "9999-12-31")) {
                issues.push(issue("OVERLAPPING_LOTTERY_SOURCE_EFFECTIVE_RANGES", "sources[" + j + "]", "Versions of one source identity must have non-overlapping effective periods."));
            }
        }
    }
    return issues.length ? validationFailure(issues) : validationSuccess(valid);
}
