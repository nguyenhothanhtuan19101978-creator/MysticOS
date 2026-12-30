export const XSMB_ARCHIVE_RESEARCH_SCHEMA_VERSION = 1 as const;
export const XSMB_ARCHIVE_RESEARCH_MODE = "LOCAL_ARCHIVE_RESEARCH" as const;
export const XSMB_ARCHIVE_RESEARCH_PROVENANCE =
  "SINGLE_SOURCE_ARCHIVE" as const;
export const XSMB_ARCHIVE_EXPECTED_RESULT_COUNT = 27 as const;

export const XSMB_ARCHIVE_RESEARCH_TIER_IDS = [
  "db",
  "g1",
  "g2",
  "g3",
  "g4",
  "g5",
  "g6",
  "g7",
] as const;

export type XSMBArchiveTierId = (typeof XSMB_ARCHIVE_RESEARCH_TIER_IDS)[number];

export type XSMBArchiveTierResults = Readonly<
  Record<XSMBArchiveTierId, readonly string[]>
>;

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;

const TIER_COUNTS: Readonly<Record<XSMBArchiveTierId, number>> = {
  db: 1,
  g1: 1,
  g2: 2,
  g3: 6,
  g4: 4,
  g5: 6,
  g6: 3,
  g7: 4,
};

export interface XSMBArchivePrizeResult {
  readonly resultId: string;
  readonly tierId: XSMBArchiveTierId;
  readonly ordinal: number;
  readonly value: string;
}

export interface XSMBArchiveManifestEntry {
  readonly drawDate: string;
  readonly archiveRelativePath: string;
  readonly archiveFileHash: string;
  readonly contentHash: string;
  readonly normalizedContentHash: string;
  readonly fetchedAt: string;
  readonly provider: "XoSoVN";
  readonly sourceUrl: string;
  readonly upstreamOriginId: string;
  readonly upstreamOriginEvidence: "OBSERVED_FROM_SOURCE_URL";
  readonly archiveFormat: "STANDARD" | "RECOVERY_LEGACY";
  readonly projectionVersion: string;
  readonly resultCount: 27;
}

export interface XSMBArchiveSource {
  /** Adapter identity; it is not a lottery issuer or station identity. */
  readonly sourceId: string;
  readonly provider: "XoSoVN";
  readonly sourceUrl: string;
  /** Observed HTTP origin; not proof of independent-source identity. */
  readonly upstreamOriginId: string;
  readonly upstreamOriginEvidence: "OBSERVED_FROM_SOURCE_URL";
}

export interface XSMBArchiveResearchRecord {
  readonly drawId: string;
  readonly drawDate: string;
  readonly resultCount: 27;
  /** Exact values retained from the archive before any in-memory normalization. */
  readonly originalResults: XSMBArchiveTierResults;
  /** Canonical tier-width values read from the archive. */
  readonly results: XSMBArchiveTierResults;
  readonly projectedResults: readonly XSMBArchivePrizeResult[];
  readonly manifest: XSMBArchiveManifestEntry;
}

export interface XSMBArchiveResearchDatasetInput {
  readonly datasetId: string;
  readonly source: XSMBArchiveSource;
  readonly manifestHash: string;
  readonly records: readonly XSMBArchiveResearchRecord[];
}

export interface XSMBArchiveResearchDataset {
  readonly schemaVersion: typeof XSMB_ARCHIVE_RESEARCH_SCHEMA_VERSION;
  readonly datasetId: string;
  readonly mode: typeof XSMB_ARCHIVE_RESEARCH_MODE;
  readonly provenance: typeof XSMB_ARCHIVE_RESEARCH_PROVENANCE;
  readonly productionConsensusEligible: false;
  readonly source: XSMBArchiveSource;
  readonly manifestHash: string;
  readonly dateRange: {
    readonly startInclusive: string;
    readonly endInclusive: string;
  };
  readonly recordCount: number;
  readonly resultCount: number;
  readonly records: readonly XSMBArchiveResearchRecord[];
  readonly contentHash: string;
}

function assertNonBlank(
  value: unknown,
  field: string,
): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(field + " must be a non-empty string.");
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isRealIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(value + "T00:00:00.000Z");

  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function compareStable(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function canonicalize(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return "[" + value.map((item) => canonicalize(item)).join(",") + "]";
  }

  const object = value as Record<string, unknown>;
  const keys = Object.keys(object).sort(compareStable);

  return (
    "{" +
    keys
      .map((key) => JSON.stringify(key) + ":" + canonicalize(object[key]))
      .join(",") +
    "}"
  );
}

async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);

  return (
    "sha256:" +
    Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("")
  );
}

function validateTierResults(
  value: unknown,
  field: string,
): asserts value is XSMBArchiveTierResults {
  if (!isRecord(value)) {
    throw new Error(field + " must be an object.");
  }

  const actualKeys = Object.keys(value).sort(compareStable);
  const expectedKeys = [...XSMB_ARCHIVE_RESEARCH_TIER_IDS].sort(compareStable);

  if (JSON.stringify(actualKeys) !== JSON.stringify(expectedKeys)) {
    throw new Error(
      field + " must contain exactly the eight XSMB prize tiers.",
    );
  }

  for (const tierId of XSMB_ARCHIVE_RESEARCH_TIER_IDS) {
    const values = value[tierId];

    if (
      !Array.isArray(values) ||
      values.length !== TIER_COUNTS[tierId] ||
      values.some((item) => typeof item !== "string" || !/^\d+$/.test(item))
    ) {
      throw new Error(
        field + "." + tierId + " has invalid values or cardinality.",
      );
    }
  }
}

function validateManifestEntry(
  entry: XSMBArchiveManifestEntry,
  source: XSMBArchiveSource,
  drawDate: string,
): void {
  if (!entry || typeof entry !== "object") {
    throw new Error("Archive manifest entry is required.");
  }

  if (entry.drawDate !== drawDate || !isRealIsoDate(entry.drawDate)) {
    throw new Error(
      "Archive manifest draw date does not match its research record.",
    );
  }

  assertNonBlank(entry.archiveRelativePath, "manifest.archiveRelativePath");
  assertNonBlank(entry.fetchedAt, "manifest.fetchedAt");
  assertNonBlank(entry.provider, "manifest.provider");
  assertNonBlank(entry.sourceUrl, "manifest.sourceUrl");
  assertNonBlank(entry.upstreamOriginId, "manifest.upstreamOriginId");
  assertNonBlank(entry.projectionVersion, "manifest.projectionVersion");

  if (
    !SHA256_PATTERN.test(entry.archiveFileHash) ||
    !SHA256_PATTERN.test(entry.contentHash) ||
    !SHA256_PATTERN.test(entry.normalizedContentHash)
  ) {
    throw new Error("Archive manifest entry contains an invalid SHA-256 hash.");
  }

  if (
    entry.archiveFormat !== "STANDARD" &&
    entry.archiveFormat !== "RECOVERY_LEGACY"
  ) {
    throw new Error(
      "Archive manifest entry has an unsupported archive format.",
    );
  }

  if (
    entry.resultCount !== XSMB_ARCHIVE_EXPECTED_RESULT_COUNT ||
    entry.provider !== source.provider ||
    entry.upstreamOriginEvidence !== "OBSERVED_FROM_SOURCE_URL"
  ) {
    throw new Error(
      "Archive manifest entry does not match the source contract.",
    );
  }

  let entryUrl: URL;
  let sourceUrl: URL;

  try {
    entryUrl = new URL(entry.sourceUrl);
    sourceUrl = new URL(source.sourceUrl);
  } catch {
    throw new Error("Archive manifest contains an invalid source URL.");
  }

  if (
    entryUrl.origin !== sourceUrl.origin ||
    entry.upstreamOriginId !== source.upstreamOriginId
  ) {
    throw new Error(
      "Archive manifest source fields do not match the dataset source descriptor.",
    );
  }

  let upstreamOrigin: URL;

  try {
    upstreamOrigin = new URL(entry.upstreamOriginId);
  } catch {
    throw new Error("Archive manifest upstream origin is invalid.");
  }

  if (upstreamOrigin.origin !== entryUrl.origin) {
    throw new Error(
      "Archive manifest upstream origin does not match its source URL origin.",
    );
  }
}

function validateSource(source: XSMBArchiveSource): void {
  if (!source || typeof source !== "object") {
    throw new Error("An archive source descriptor is required.");
  }

  assertNonBlank(source.sourceId, "source.sourceId");
  assertNonBlank(source.provider, "source.provider");
  assertNonBlank(source.sourceUrl, "source.sourceUrl");
  assertNonBlank(source.upstreamOriginId, "source.upstreamOriginId");

  if (
    source.provider !== "XoSoVN" ||
    source.upstreamOriginEvidence !== "OBSERVED_FROM_SOURCE_URL"
  ) {
    throw new Error("Unsupported XSMB archive source descriptor.");
  }

  let sourceUrl: URL;
  let upstreamOrigin: URL;

  try {
    sourceUrl = new URL(source.sourceUrl);
    upstreamOrigin = new URL(source.upstreamOriginId);
  } catch {
    throw new Error("Archive source descriptor contains an invalid URL.");
  }

  if (
    sourceUrl.protocol !== "https:" ||
    upstreamOrigin.origin !== sourceUrl.origin
  ) {
    throw new Error(
      "Archive source URL and observed upstream origin do not match.",
    );
  }
}

function validateProjectedResults(record: XSMBArchiveResearchRecord): void {
  if (
    !Array.isArray(record.projectedResults) ||
    record.projectedResults.length !== XSMB_ARCHIVE_EXPECTED_RESULT_COUNT
  ) {
    throw new Error(
      "Every archive research record must preserve all 27 projected results.",
    );
  }

  let projectedIndex = 0;

  for (const tierId of XSMB_ARCHIVE_RESEARCH_TIER_IDS) {
    const tierValues = record.results[tierId];

    for (let ordinal = 1; ordinal <= TIER_COUNTS[tierId]; ordinal += 1) {
      const projected = record.projectedResults[projectedIndex];

      if (!isRecord(projected)) {
        throw new Error(
          "Projected result at index " + projectedIndex + " must be an object.",
        );
      }

      const expectedValue = tierValues[ordinal - 1];
      const expectedResultId = tierId + "-" + ordinal;

      if (
        projected.resultId !== expectedResultId ||
        projected.tierId !== tierId ||
        projected.ordinal !== ordinal ||
        projected.value !== expectedValue
      ) {
        throw new Error(
          "Projected result does not match " +
            tierId +
            " ordinal " +
            ordinal +
            " in the canonical archive results.",
        );
      }

      projectedIndex += 1;
    }
  }

  if (projectedIndex !== XSMB_ARCHIVE_EXPECTED_RESULT_COUNT) {
    throw new Error(
      "Projected result validation did not account for all 27 results.",
    );
  }
}

function validateResearchRecord(
  record: XSMBArchiveResearchRecord,
  source: XSMBArchiveSource,
): void {
  if (!record || typeof record !== "object") {
    throw new Error("Archive research record must be an object.");
  }

  assertNonBlank(record.drawId, "record.drawId");

  if (!isRealIsoDate(record.drawDate)) {
    throw new Error("Archive research record has an invalid draw date.");
  }

  if (record.resultCount !== XSMB_ARCHIVE_EXPECTED_RESULT_COUNT) {
    throw new Error(
      "Archive research record must preserve exactly 27 results.",
    );
  }

  validateTierResults(record.originalResults, "record.originalResults");
  validateTierResults(record.results, "record.results");

  validateManifestEntry(record.manifest, source, record.drawDate);

  validateProjectedResults(record);
}

function copyTierResults(
  results: XSMBArchiveTierResults,
): XSMBArchiveTierResults {
  return {
    db: [...results.db],
    g1: [...results.g1],
    g2: [...results.g2],
    g3: [...results.g3],
    g4: [...results.g4],
    g5: [...results.g5],
    g6: [...results.g6],
    g7: [...results.g7],
  };
}

function copyResearchRecord(
  record: XSMBArchiveResearchRecord,
): XSMBArchiveResearchRecord {
  return {
    drawId: record.drawId,
    drawDate: record.drawDate,
    resultCount: record.resultCount,
    originalResults: copyTierResults(record.originalResults),
    results: copyTierResults(record.results),
    projectedResults: record.projectedResults.map((result) => ({
      resultId: result.resultId,
      tierId: result.tierId,
      ordinal: result.ordinal,
      value: result.value,
    })),
    manifest: {
      drawDate: record.manifest.drawDate,
      archiveRelativePath: record.manifest.archiveRelativePath,
      archiveFileHash: record.manifest.archiveFileHash,
      contentHash: record.manifest.contentHash,
      normalizedContentHash: record.manifest.normalizedContentHash,
      fetchedAt: record.manifest.fetchedAt,
      provider: record.manifest.provider,
      sourceUrl: record.manifest.sourceUrl,
      upstreamOriginId: record.manifest.upstreamOriginId,
      upstreamOriginEvidence: record.manifest.upstreamOriginEvidence,
      archiveFormat: record.manifest.archiveFormat,
      projectionVersion: record.manifest.projectionVersion,
      resultCount: record.manifest.resultCount,
    },
  };
}

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);

    for (const nested of Object.values(value as Record<string, unknown>)) {
      deepFreeze(nested);
    }
  }

  return value;
}

export async function createXSMBArchiveResearchDataset(
  input: XSMBArchiveResearchDatasetInput,
): Promise<XSMBArchiveResearchDataset> {
  if (!input || typeof input !== "object") {
    throw new Error("XSMB archive research dataset input is required.");
  }

  assertNonBlank(input.datasetId, "datasetId");

  if (!SHA256_PATTERN.test(input.manifestHash)) {
    throw new Error("Dataset manifestHash must be a valid SHA-256 hash.");
  }

  validateSource(input.source);

  if (!Array.isArray(input.records) || input.records.length === 0) {
    throw new Error(
      "XSMB archive research dataset must contain at least one record.",
    );
  }

  const sortedRecords = [...input.records].sort((left, right) =>
    compareStable(left.drawDate, right.drawDate),
  );

  const seenDrawIds = new Set<string>();
  const seenDrawDates = new Set<string>();

  for (const record of sortedRecords) {
    validateResearchRecord(record, input.source);

    if (seenDrawIds.has(record.drawId)) {
      throw new Error(
        "XSMB archive research dataset contains a duplicate drawId.",
      );
    }

    if (seenDrawDates.has(record.drawDate)) {
      throw new Error(
        "XSMB archive research dataset contains a duplicate draw date.",
      );
    }

    seenDrawIds.add(record.drawId);
    seenDrawDates.add(record.drawDate);
  }

  const records = sortedRecords.map(copyResearchRecord);

  const source: XSMBArchiveSource = {
    sourceId: input.source.sourceId,
    provider: input.source.provider,
    sourceUrl: input.source.sourceUrl,
    upstreamOriginId: input.source.upstreamOriginId,
    upstreamOriginEvidence: input.source.upstreamOriginEvidence,
  };

  const resultCount = records.length * XSMB_ARCHIVE_EXPECTED_RESULT_COUNT;

  const payload = {
    schemaVersion: XSMB_ARCHIVE_RESEARCH_SCHEMA_VERSION,
    datasetId: input.datasetId,
    mode: XSMB_ARCHIVE_RESEARCH_MODE,
    provenance: XSMB_ARCHIVE_RESEARCH_PROVENANCE,
    productionConsensusEligible: false as const,
    source,
    manifestHash: input.manifestHash,
    dateRange: {
      startInclusive: records[0].drawDate,
      endInclusive: records[records.length - 1].drawDate,
    },
    recordCount: records.length,
    resultCount,
    records,
  };

  const contentHash = await sha256(canonicalize(payload));

  return deepFreeze({
    ...payload,
    contentHash,
  }) as XSMBArchiveResearchDataset;
}
