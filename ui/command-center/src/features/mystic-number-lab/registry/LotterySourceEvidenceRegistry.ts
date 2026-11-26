import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "../validation/ValidationIssue";
import { validateLotterySourceEvidence } from "../validation/validateLotterySourceEvidence";

export interface LotterySourceEvidenceLookup {
    readonly sourceId: string;
    readonly sourceRecordId: string;
    readonly contentHash?: string;
}

/** Validates evidence snapshots and rejects reused immutable snapshot identities. */
export function validateLotterySourceEvidenceRegistry(
    records: unknown
): ValidationResult<readonly LotterySourceEvidenceRecord[]> {
    if (!Array.isArray(records)) {
        return validationFailure([{
            code: "LOTTERY_SOURCE_EVIDENCE_REGISTRY_NOT_ARRAY",
            path: "$",
            message: "Lottery source evidence registry must be an array.",
            severity: "error"
        }]);
    }

    const issues: ValidationIssue[] = [];
    const validRecords: LotterySourceEvidenceRecord[] = [];
    const seen = new Set<string>();

    records.forEach((item, index) => {
        const result = validateLotterySourceEvidence(item);
        if (!result.valid) {
            result.issues.forEach(issue => issues.push({
                ...issue,
                path: "records[" + index + "]." + issue.path
            }));
            return;
        }

        const record = result.value;
        const identity = record.sourceId + "::" + record.sourceRecordId;
        if (seen.has(identity)) {
            issues.push({
                code: "DUPLICATE_LOTTERY_SOURCE_EVIDENCE_IDENTITY",
                path: "records[" + index + "]",
                message: "A source snapshot identity may appear only once in the registry.",
                severity: "error"
            });
            return;
        }
        seen.add(identity);
        validRecords.push(record);
    });

    if (issues.length) return validationFailure(issues);
    return validationSuccess(validRecords);
}

/** Resolves an exact immutable source snapshot; optional hash matching prevents stale evidence references. */
export function resolveLotterySourceEvidence(
    records: readonly LotterySourceEvidenceRecord[],
    lookup: LotterySourceEvidenceLookup
): ValidationResult<LotterySourceEvidenceRecord> {
    const registry = validateLotterySourceEvidenceRegistry(records);
    if (!registry.valid) return validationFailure(registry.issues);

    const matches = registry.value.filter(record =>
        record.sourceId === lookup.sourceId &&
        record.sourceRecordId === lookup.sourceRecordId &&
        (lookup.contentHash === undefined || record.contentHash === lookup.contentHash)
    );

    if (matches.length === 0) {
        return validationFailure([{
            code: "LOTTERY_SOURCE_EVIDENCE_NOT_FOUND",
            path: "$",
            message: "No source evidence snapshot matches the requested identity and content hash.",
            severity: "error"
        }]);
    }
    if (matches.length > 1) {
        return validationFailure([{
            code: "AMBIGUOUS_LOTTERY_SOURCE_EVIDENCE",
            path: "$",
            message: "More than one source evidence snapshot matches the lookup.",
            severity: "error"
        }]);
    }
    return validationSuccess(matches[0]);
}
