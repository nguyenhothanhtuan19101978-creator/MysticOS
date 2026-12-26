import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import { validateLotterySourceEvidenceRegistry } from "./LotterySourceEvidenceRegistry";
import type {
  LotteryIssuerCatalogueEntry,
  LotteryIssuerLookup,
  LotteryStationCatalogueEntry,
  LotteryStationLookup,
} from "../contracts/LotteryIssuerStationContracts";
import {
  validationFailure,
  validationSuccess,
  type ValidationIssue,
  type ValidationResult,
} from "../validation/ValidationIssue";
import {
  validateLotteryIssuerCatalogueEntry,
  validateLotteryStationCatalogueEntry,
} from "../validation/validateLotteryIssuerStation";

function overlaps(
  a: { effectiveFrom: string; effectiveTo?: string },
  b: { effectiveFrom: string; effectiveTo?: string },
): boolean {
  return (
    a.effectiveFrom <= (b.effectiveTo ?? "9999-12-31") &&
    b.effectiveFrom <= (a.effectiveTo ?? "9999-12-31")
  );
}

function isLocalDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function validateLotteryIssuerRegistry(
  entries: unknown,
): ValidationResult<readonly LotteryIssuerCatalogueEntry[]> {
  if (!Array.isArray(entries))
    return validationFailure([
      {
        code: "LOTTERY_ISSUER_REGISTRY_NOT_ARRAY",
        path: "$",
        message: "Issuer registry must be an array.",
        severity: "error",
      },
    ]);
  const issues: ValidationIssue[] = [];
  const valid: LotteryIssuerCatalogueEntry[] = [];
  entries.forEach((entry, index) => {
    const result = validateLotteryIssuerCatalogueEntry(entry);
    if (!result.valid)
      result.issues.forEach((issue) =>
        issues.push({ ...issue, path: "issuers[" + index + "]." + issue.path }),
      );
    else valid.push(result.value);
  });
  for (let i = 0; i < valid.length; i++)
    for (let j = i + 1; j < valid.length; j++) {
      if (
        valid[i].issuerId === valid[j].issuerId &&
        valid[i].regions.some((region) => valid[j].regions.includes(region)) &&
        overlaps(valid[i], valid[j])
      ) {
        issues.push({
          code: "OVERLAPPING_LOTTERY_ISSUER_EFFECTIVE_RANGES",
          path: "issuers[" + j + "]",
          message: "An issuer cannot have overlapping catalogue versions.",
          severity: "error",
        });
      }
    }
  return issues.length ? validationFailure(issues) : validationSuccess(valid);
}

export function validateLotteryStationRegistry(
  entries: unknown,
): ValidationResult<readonly LotteryStationCatalogueEntry[]> {
  if (!Array.isArray(entries))
    return validationFailure([
      {
        code: "LOTTERY_STATION_REGISTRY_NOT_ARRAY",
        path: "$",
        message: "Station registry must be an array.",
        severity: "error",
      },
    ]);
  const issues: ValidationIssue[] = [];
  const valid: LotteryStationCatalogueEntry[] = [];
  entries.forEach((entry, index) => {
    const result = validateLotteryStationCatalogueEntry(entry);
    if (!result.valid)
      result.issues.forEach((issue) =>
        issues.push({
          ...issue,
          path: "stations[" + index + "]." + issue.path,
        }),
      );
    else valid.push(result.value);
  });
  for (let i = 0; i < valid.length; i++)
    for (let j = i + 1; j < valid.length; j++) {
      const left = valid[i],
        right = valid[j];
      if (
        left.stationId === right.stationId &&
        left.issuerId === right.issuerId &&
        left.regionId === right.regionId &&
        overlaps(left, right)
      ) {
        issues.push({
          code: "OVERLAPPING_LOTTERY_STATION_EFFECTIVE_RANGES",
          path: "stations[" + j + "]",
          message:
            "A station identity cannot have overlapping effective catalogue versions.",
          severity: "error",
        });
      }
    }
  return issues.length ? validationFailure(issues) : validationSuccess(valid);
}

export function resolveLotteryIssuer(
  entries: readonly LotteryIssuerCatalogueEntry[],
  lookup: LotteryIssuerLookup,
): ValidationResult<LotteryIssuerCatalogueEntry> {
  const registry = validateLotteryIssuerRegistry(entries);
  if (!registry.valid) return validationFailure(registry.issues);
  if (!isLocalDate(lookup.drawDate))
    return validationFailure([
      {
        code: "INVALID_LOTTERY_ISSUER_LOOKUP_DATE",
        path: "drawDate",
        message: "drawDate must be a real YYYY-MM-DD local date.",
        severity: "error",
      },
    ]);
  const matches = registry.value.filter(
    (entry) =>
      entry.issuerId === lookup.issuerId &&
      (lookup.regionId === undefined ||
        entry.regions.includes(lookup.regionId)) &&
      entry.effectiveFrom <= lookup.drawDate &&
      (entry.effectiveTo === undefined || lookup.drawDate <= entry.effectiveTo),
  );
  if (matches.length !== 1)
    return validationFailure([
      {
        code: matches.length
          ? "AMBIGUOUS_LOTTERY_ISSUER"
          : "LOTTERY_ISSUER_NOT_FOUND",
        path: "$",
        message: matches.length
          ? "Issuer lookup matched more than one effective entry."
          : "No issuer is effective for the requested date and region.",
        severity: "error",
      },
    ]);
  return validationSuccess(matches[0]);
}

export function resolveLotteryStation(
  entries: readonly LotteryStationCatalogueEntry[],
  lookup: LotteryStationLookup,
): ValidationResult<LotteryStationCatalogueEntry> {
  const registry = validateLotteryStationRegistry(entries);
  if (!registry.valid) return validationFailure(registry.issues);
  if (!isLocalDate(lookup.drawDate))
    return validationFailure([
      {
        code: "INVALID_LOTTERY_STATION_LOOKUP_DATE",
        path: "drawDate",
        message: "drawDate must be a real YYYY-MM-DD local date.",
        severity: "error",
      },
    ]);
  const matches = registry.value.filter(
    (entry) =>
      entry.stationId === lookup.stationId &&
      entry.issuerId === lookup.issuerId &&
      entry.regionId === lookup.regionId &&
      entry.effectiveFrom <= lookup.drawDate &&
      (entry.effectiveTo === undefined || lookup.drawDate <= entry.effectiveTo),
  );
  if (matches.length !== 1)
    return validationFailure([
      {
        code: matches.length
          ? "AMBIGUOUS_LOTTERY_STATION"
          : "LOTTERY_STATION_NOT_FOUND",
        path: "$",
        message: matches.length
          ? "Station lookup matched more than one effective entry."
          : "No station matches the issuer, region and draw date.",
        severity: "error",
      },
    ]);
  return validationSuccess(matches[0]);
}

export interface LotteryIssuerStationEvidenceIntegrity {
  readonly issuers: readonly LotteryIssuerCatalogueEntry[];
  readonly stations: readonly LotteryStationCatalogueEntry[];
}

/**
 * Validates catalogue entries and proves every evidence reference resolves to
 * one immutable source snapshot with the exact captured-byte hash.
 * Secondary sources cannot establish issuer or station catalogue facts.
 */
export function validateLotteryIssuerStationEvidenceIntegrity(
  issuers: unknown,
  stations: unknown,
  evidenceRecords: unknown,
  options: { readonly allowSecondaryEvidenceForLocalDev?: boolean } = {},
): ValidationResult<LotteryIssuerStationEvidenceIntegrity> {
  const allowSecondaryEvidenceForLocalDev =
    options.allowSecondaryEvidenceForLocalDev === true && import.meta.env.DEV;
  if (
    options.allowSecondaryEvidenceForLocalDev === true &&
    !import.meta.env.DEV
  ) {
    return validationFailure([
      {
        code: "LOTTERY_LOCAL_DEV_EVIDENCE_OUTSIDE_DEV_BUILD",
        path: "options.allowSecondaryEvidenceForLocalDev",
        message:
          "Secondary catalogue fixture evidence is available only in Vite development builds.",
        severity: "error",
      },
    ]);
  }
  const issuerRegistry = validateLotteryIssuerRegistry(issuers);
  const stationRegistry = validateLotteryStationRegistry(stations);
  const evidenceRegistry =
    validateLotterySourceEvidenceRegistry(evidenceRecords);
  const initialIssues: ValidationIssue[] = [];

  if (!issuerRegistry.valid) initialIssues.push(...issuerRegistry.issues);
  if (!stationRegistry.valid) initialIssues.push(...stationRegistry.issues);
  if (!evidenceRegistry.valid) initialIssues.push(...evidenceRegistry.issues);
  if (initialIssues.length) return validationFailure(initialIssues);

  // Keep the discriminated-union narrowing explicit for TypeScript builds.
  if (issuerRegistry.valid === false)
    return validationFailure(issuerRegistry.issues);
  if (stationRegistry.valid === false)
    return validationFailure(stationRegistry.issues);
  if (evidenceRegistry.valid === false)
    return validationFailure(evidenceRegistry.issues);

  const issues: ValidationIssue[] = [];
  const snapshots = new Map<string, LotterySourceEvidenceRecord>();
  for (const record of evidenceRegistry.value) {
    snapshots.set(record.sourceId + "::" + record.sourceRecordId, record);
  }

  const checkReferences = (
    entries: readonly (
      LotteryIssuerCatalogueEntry | LotteryStationCatalogueEntry
    )[],
    collectionPath: "issuers" | "stations",
  ): void => {
    entries.forEach((entry, entryIndex) => {
      entry.evidence.forEach((reference, evidenceIndex) => {
        const path =
          collectionPath +
          "[" +
          entryIndex +
          "].evidence[" +
          evidenceIndex +
          "]";
        const snapshot = snapshots.get(
          reference.sourceId + "::" + reference.sourceRecordId,
        );
        if (!snapshot) {
          issues.push({
            code: "LOTTERY_CATALOGUE_EVIDENCE_SNAPSHOT_NOT_FOUND",
            path,
            message:
              "Catalogue evidence must resolve to an existing immutable source snapshot.",
            severity: "error",
          });
          return;
        }
        if (snapshot.contentHash !== reference.contentHash) {
          issues.push({
            code: "LOTTERY_CATALOGUE_EVIDENCE_HASH_MISMATCH",
            path: path + ".contentHash",
            message:
              "Catalogue evidence hash must exactly match the captured source snapshot.",
            severity: "error",
          });
        }
        if (
          snapshot.authority === "secondary" &&
          !allowSecondaryEvidenceForLocalDev
        ) {
          issues.push({
            code: "LOTTERY_CATALOGUE_SECONDARY_EVIDENCE_NOT_ALLOWED",
            path,
            message:
              "Secondary sources cannot establish issuer or station catalogue facts.",
            severity: "error",
          });
        }
      });
    });
  };

  checkReferences(issuerRegistry.value, "issuers");
  checkReferences(stationRegistry.value, "stations");
  if (issues.length) return validationFailure(issues);

  return validationSuccess({
    issuers: issuerRegistry.value,
    stations: stationRegistry.value,
  });
}

import type { LotterySourceRegistryEntry } from "../contracts/LotterySourceRegistryContracts";
import { resolveApprovedLotterySource } from "./LotterySourceRegistry";

/**
 * Stronger catalogue gate: every issuer/station evidence reference must also
 * be backed by a source that is approved for the exact region/station and
 * effective date in the governed Source Registry.
 *
 * The legacy integrity function remains available for validating historical
 * snapshot references without asserting that the publisher has been approved.
 */
export function validateLotteryIssuerStationGovernedEvidenceIntegrity(
  issuers: unknown,
  stations: unknown,
  evidenceRecords: unknown,
  sourceRegistry: readonly LotterySourceRegistryEntry[],
): ValidationResult<LotteryIssuerStationEvidenceIntegrity> {
  const integrity = validateLotteryIssuerStationEvidenceIntegrity(
    issuers,
    stations,
    evidenceRecords,
  );
  if (!integrity.valid) return integrity;

  if (!Array.isArray(evidenceRecords)) {
    return validationFailure([
      {
        code: "LOTTERY_GOVERNED_CATALOGUE_EVIDENCE_NOT_ARRAY",
        path: "evidenceRecords",
        message: "Evidence records must be an array.",
        severity: "error",
      },
    ]);
  }
  const snapshots = evidenceRecords as LotterySourceEvidenceRecord[];
  const issues: ValidationIssue[] = [];

  const check = (
    entries: readonly (
      LotteryIssuerCatalogueEntry | LotteryStationCatalogueEntry
    )[],
    collection: "issuers" | "stations",
  ): void => {
    entries.forEach((entry, entryIndex) => {
      const scopes: {
        regionId: LotteryIssuerCatalogueEntry["regions"][number];
        stationId?: string;
      }[] =
        collection === "issuers"
          ? (entry as LotteryIssuerCatalogueEntry).regions.map((regionId) => ({
              regionId,
            }))
          : [
              {
                regionId: (entry as LotteryStationCatalogueEntry).regionId,
                stationId: (entry as LotteryStationCatalogueEntry).stationId,
              },
            ];
      for (const reference of entry.evidence) {
        for (const scope of scopes) {
          const approved = resolveApprovedLotterySource(
            sourceRegistry,
            {
              sourceId: reference.sourceId,
              asOfDate: entry.effectiveFrom,
              regionId: scope.regionId,
              ...(scope.stationId ? { stationId: scope.stationId } : {}),
            },
            snapshots,
          );
          if (
            !approved.valid ||
            (approved.valid &&
              (entry.effectiveTo === undefined
                ? approved.value.effectiveTo !== undefined
                : approved.value.effectiveTo !== undefined &&
                  approved.value.effectiveTo < entry.effectiveTo))
          ) {
            issues.push({
              code: "LOTTERY_CATALOGUE_SOURCE_NOT_APPROVED_FOR_SCOPE",
              path: collection + "[" + entryIndex + "].evidence",
              message:
                "Catalogue evidence must come from one approved source version covering the full catalogue effective range and exact region/station scope.",
              severity: "error",
            });
          }
        }
      }
    });
  };

  check(integrity.value.issuers, "issuers");
  check(integrity.value.stations, "stations");
  return issues.length
    ? validationFailure(issues)
    : validationSuccess(integrity.value);
}
