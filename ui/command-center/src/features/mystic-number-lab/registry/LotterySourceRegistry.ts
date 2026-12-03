import type { LotterySourceRegistryEntry, LotterySourceRegistryLookup } from "../contracts/LotterySourceRegistryContracts";
import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import type { ValidationIssue, ValidationResult } from "../validation/ValidationIssue";
import { validationFailure, validationSuccess } from "../validation/ValidationIssue";
import { validateLotterySourceRegistry } from "../validation/validateLotterySourceRegistry";

/** Resolves exactly one approved source that is effective for the requested date and scope. */
export function resolveApprovedLotterySource(
    entries: readonly LotterySourceRegistryEntry[],
    lookup: LotterySourceRegistryLookup,
    evidenceRecords: readonly LotterySourceEvidenceRecord[]
): ValidationResult<LotterySourceRegistryEntry> {
    const registry = validateLotterySourceRegistry(entries, evidenceRecords);
    if (!registry.valid) return validationFailure(registry.issues);
    const date = new Date(lookup.asOfDate + "T00:00:00.000Z");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lookup.asOfDate) ||
        !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== lookup.asOfDate) {
        return validationFailure([{ code: "INVALID_LOTTERY_SOURCE_LOOKUP_DATE", path: "asOfDate", message: "asOfDate must be a real YYYY-MM-DD date.", severity: "error" }]);
    }
    const matches = registry.value.filter(entry =>
        entry.sourceId === lookup.sourceId &&
        entry.reviewStatus === "approved" &&
        entry.effectiveFrom <= lookup.asOfDate &&
        (entry.effectiveTo === undefined || lookup.asOfDate <= entry.effectiveTo) &&
        (lookup.regionId === undefined || entry.supportedRegions.includes(lookup.regionId)) &&
        (lookup.stationId === undefined || entry.supportedStationIds.includes(lookup.stationId))
    );
    if (matches.length !== 1) {
        return validationFailure([{
            code: matches.length ? "AMBIGUOUS_APPROVED_LOTTERY_SOURCE" : "APPROVED_LOTTERY_SOURCE_NOT_FOUND",
            path: "$",
            message: matches.length ? "More than one approved source matches the requested identity and scope." : "No approved source is effective for the requested date and scope.",
            severity: "error"
        }]);
    }
    return validationSuccess(matches[0]);
}

/** Returns the count of distinct approved independence groups for a scope and date. */
export function countApprovedIndependentLotterySources(
    entries: readonly LotterySourceRegistryEntry[],
    lookup: Omit<LotterySourceRegistryLookup, "sourceId">,
    evidenceRecords: readonly LotterySourceEvidenceRecord[]
): ValidationResult<number> {
    const registry = validateLotterySourceRegistry(entries, evidenceRecords);
    if (!registry.valid) return validationFailure(registry.issues);
    const date = new Date(lookup.asOfDate + "T00:00:00.000Z");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lookup.asOfDate) ||
        !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== lookup.asOfDate) {
        return validationFailure([{ code: "INVALID_LOTTERY_SOURCE_LOOKUP_DATE", path: "asOfDate", message: "asOfDate must be a real YYYY-MM-DD date.", severity: "error" }]);
    }
    const groups = new Set(registry.value.filter(entry =>
        entry.reviewStatus === "approved" &&
        entry.effectiveFrom <= lookup.asOfDate &&
        (entry.effectiveTo === undefined || lookup.asOfDate <= entry.effectiveTo) &&
        (lookup.regionId === undefined || entry.supportedRegions.includes(lookup.regionId)) &&
        (lookup.stationId === undefined || entry.supportedStationIds.includes(lookup.stationId))
    ).map(entry => entry.independenceGroupId));
    return validationSuccess(groups.size);
}
