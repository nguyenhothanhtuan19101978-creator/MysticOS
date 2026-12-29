import { createHash, randomUUID } from "node:crypto";
import {
  lstat,
  mkdir,
  readFile,
  readdir,
  writeFile,
} from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";

export const XSMB_ARCHIVE_PROJECTION_VERSION =
  "xsmb-two-digit-last-two-v1" as const;

export const XSMB_ARCHIVE_TIER_IDS = [
  "db",
  "g1",
  "g2",
  "g3",
  "g4",
  "g5",
  "g6",
  "g7",
] as const;

type XSMBArchiveTierId = (typeof XSMB_ARCHIVE_TIER_IDS)[number];
type XSMBArchiveResults = Readonly<
  Record<XSMBArchiveTierId, readonly string[]>
>;

const TIER_COUNTS = [1, 1, 2, 6, 4, 6, 3, 4] as const;
const TIER_WIDTHS = [5, 5, 5, 5, 4, 4, 3, 2] as const;
const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;
const ARCHIVE_NAME_PATTERN =
  /^xsmb-(\d{4}-\d{2}-\d{2})(?:-([a-f0-9]{64}))?\.json$/i;

export type XSMBArchiveFormat = "STANDARD" | "RECOVERY_LEGACY";

export interface XSMBArchiveReaderOptions {
  readonly archiveDirectory?: string;
}

export interface XSMBArchiveEvidenceRecord {
  readonly drawDate: string;
  readonly archiveRelativePath: string;
  readonly archiveFileHash: string;
  /** Hash stored inside the archive, calculated over its original result arrays. */
  readonly contentHash: string;
  /** Hash of the normalized, tier-width-correct result arrays. */
  readonly normalizedContentHash: string;
  readonly format: XSMBArchiveFormat;
  readonly fetchedAt: string;
  readonly provider: "XoSoVN";
  readonly sourceUrl: string;
  /** Observed HTTP origin only; this is not proof of legal or independent-source identity. */
  readonly upstreamOriginId: string;
  readonly upstreamOriginEvidence: "OBSERVED_FROM_SOURCE_URL";
  readonly resultCount: 27;
  /** Unmodified values read from the archive, retained for full-result reconciliation. */
  readonly sourceResults: XSMBArchiveResults;
  /** Canonical tier-width values; legacy recovery padding is removed in memory only. */
  readonly results: XSMBArchiveResults;
}

export interface XSMBArchiveQuarantineRecord {
  readonly drawDate: string | null;
  readonly archiveRelativePath: string;
  readonly archiveFileHash: string | null;
  readonly reason: string;
}

export interface XSMBArchiveReadResult {
  readonly archiveDirectory: string;
  readonly records: readonly XSMBArchiveEvidenceRecord[];
  readonly quarantined: readonly XSMBArchiveQuarantineRecord[];
  readonly discoveredFileCount: number;
}

export interface XSMBArchiveEvidenceManifestEntry {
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
  readonly archiveFormat: XSMBArchiveFormat;
  readonly projectionVersion: typeof XSMB_ARCHIVE_PROJECTION_VERSION;
  readonly resultCount: 27;
}

export interface XSMBArchiveEvidenceManifest {
  readonly schemaVersion: 1;
  readonly kind: "XSMB_ARCHIVE_EVIDENCE_MANIFEST";
  readonly mode: "LOCAL_ARCHIVE_RESEARCH";
  readonly provenance: "SINGLE_SOURCE_ARCHIVE";
  readonly productionConsensusEligible: false;
  readonly projectionVersion: typeof XSMB_ARCHIVE_PROJECTION_VERSION;
  readonly generatedAt: string;
  readonly archiveDirectoryRelative: string;
  readonly observedUpstreamOrigins: readonly string[];
  readonly entries: readonly XSMBArchiveEvidenceManifestEntry[];
  readonly quarantined: readonly XSMBArchiveQuarantineRecord[];
  readonly manifestHash: string;
}

export interface XSMBArchiveEvidenceManifestOptions
  extends XSMBArchiveReaderOptions {
  readonly manifestDirectory?: string;
  readonly now?: Date;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function sha256(value: string | Buffer): string {
  return "sha256:" + createHash("sha256").update(value).digest("hex");
}

function isRealIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function isValidTimestamp(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,9})?Z$/.test(
      value,
    )
  ) {
    return false;
  }
  return Number.isFinite(new Date(value).getTime());
}

function defaultArchiveDirectory(): string {
  const localAppData =
    process.env.LOCALAPPDATA || join(homedir(), "AppData", "Local");
  return join(
    localAppData,
    "MysticOS",
    "mystic-number-lab",
    "archive",
  );
}

function dataDirectory(archiveDirectory: string): string {
  return dirname(archiveDirectory);
}

function relativeArchivePath(
  archiveDirectory: string,
  archiveName: string,
): string {
  return relative(
    dataDirectory(archiveDirectory),
    join(archiveDirectory, archiveName),
  ).split(sep).join("/");
}

function expectedContentHash(
  drawDate: string,
  results: unknown,
): string {
  return sha256(JSON.stringify({ drawDate, results }));
}

function validateResults(
  value: unknown,
): {
  readonly format: XSMBArchiveFormat;
  readonly sourceResults: XSMBArchiveResults;
  readonly results: XSMBArchiveResults;
} {
  if (!isRecord(value)) {
    throw new Error("RESULTS_NOT_OBJECT");
  }
  const keys = Object.keys(value).sort();
  const expectedKeys = [...XSMB_ARCHIVE_TIER_IDS].sort();
  if (JSON.stringify(keys) !== JSON.stringify(expectedKeys)) {
    throw new Error("TIER_SET_MISMATCH");
  }

  const sourceResults = {} as Record<
    XSMBArchiveTierId,
    readonly string[]
  >;
  for (let index = 0; index < XSMB_ARCHIVE_TIER_IDS.length; index += 1) {
    const tier = XSMB_ARCHIVE_TIER_IDS[index]!;
    const tierValues = value[tier];
    if (
      !Array.isArray(tierValues) ||
      tierValues.length !== TIER_COUNTS[index] ||
      tierValues.some(
        (item) => typeof item !== "string" || !/^\d+$/.test(item),
      )
    ) {
      throw new Error("TIER_CARDINALITY_OR_VALUE_INVALID:" + tier);
    }
    sourceResults[tier] = [...tierValues] as string[];
  }

  const isStandard = XSMB_ARCHIVE_TIER_IDS.every((tier, index) =>
    sourceResults[tier].every(
      (item) => item.length === TIER_WIDTHS[index],
    ),
  );
  const isLegacy = XSMB_ARCHIVE_TIER_IDS.every((tier, index) => {
    const padding = "0".repeat(5 - TIER_WIDTHS[index]!);
    return sourceResults[tier].every(
      (item) =>
        item.length === 5 &&
        (padding.length === 0 || item.startsWith(padding)),
    );
  });

  if (!isStandard && !isLegacy) {
    throw new Error("TIER_WIDTH_FORMAT_UNRECOGNIZED");
  }

  const format: XSMBArchiveFormat = isStandard
    ? "STANDARD"
    : "RECOVERY_LEGACY";
  const normalized = {} as Record<XSMBArchiveTierId, readonly string[]>;
  for (let index = 0; index < XSMB_ARCHIVE_TIER_IDS.length; index += 1) {
    const tier = XSMB_ARCHIVE_TIER_IDS[index]!;
    const width = TIER_WIDTHS[index]!;
    normalized[tier] =
      format === "RECOVERY_LEGACY" && width < 5
        ? sourceResults[tier].map((item) => item.slice(5 - width))
        : [...sourceResults[tier]];
  }

  return {
    format,
    sourceResults,
    results: normalized,
  };
}

async function inspectArchiveFile(
  archiveDirectory: string,
  archiveName: string,
  drawDate: string,
): Promise<
  | { readonly record: XSMBArchiveEvidenceRecord }
  | { readonly quarantine: XSMBArchiveQuarantineRecord }
> {
  const archivePath = join(archiveDirectory, archiveName);
  const relativePath = relativeArchivePath(archiveDirectory, archiveName);
  let bytes: Buffer;
  try {
    const metadata = await lstat(archivePath);
    if (!metadata.isFile() || metadata.isSymbolicLink()) {
      return {
        quarantine: {
          drawDate,
          archiveRelativePath: relativePath,
          archiveFileHash: null,
          reason: "ARCHIVE_PATH_NOT_REGULAR_FILE",
        },
      };
    }
    bytes = await readFile(archivePath);
  } catch (error) {
    return {
      quarantine: {
        drawDate,
        archiveRelativePath: relativePath,
        archiveFileHash: null,
        reason:
          "ARCHIVE_READ_FAILED:" +
          (error instanceof Error ? error.message : String(error)),
      },
    };
  }

  const archiveFileHash = sha256(bytes);
  const filenameMatch = ARCHIVE_NAME_PATTERN.exec(archiveName);
  const filenameHash = filenameMatch?.[2]?.toLowerCase() ?? null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(bytes.toString("utf8")) as unknown;
  } catch {
    return {
      quarantine: {
        drawDate,
        archiveRelativePath: relativePath,
        archiveFileHash,
        reason: "ARCHIVE_JSON_INVALID",
      },
    };
  }

  if (
    !isRecord(parsed) ||
    parsed.schemaVersion !== 1 ||
    parsed.source !== "LIVE" ||
    parsed.provider !== "XoSoVN" ||
    parsed.drawDate !== drawDate ||
    !isRealIsoDate(drawDate) ||
    parsed.resultCount !== 27 ||
    !isValidTimestamp(parsed.fetchedAt) ||
    typeof parsed.sourceUrl !== "string" ||
    typeof parsed.contentHash !== "string" ||
    !SHA256_PATTERN.test(parsed.contentHash)
  ) {
    return {
      quarantine: {
        drawDate,
        archiveRelativePath: relativePath,
        archiveFileHash,
        reason: "ARCHIVE_METADATA_SCHEMA_INVALID",
      },
    };
  }

  let sourceUrl: URL;
  try {
    sourceUrl = new URL(parsed.sourceUrl);
    if (
      sourceUrl.protocol !== "https:" ||
      sourceUrl.hostname.toLowerCase() !== "api.xosovnm.net"
    ) {
      throw new Error("SOURCE_ORIGIN_NOT_ALLOWED");
    }
  } catch {
    return {
      quarantine: {
        drawDate,
        archiveRelativePath: relativePath,
        archiveFileHash,
        reason: "SOURCE_URL_INVALID_OR_UNEXPECTED_ORIGIN",
      },
    };
  }

  let validatedResults: ReturnType<typeof validateResults>;
  try {
    validatedResults = validateResults(parsed.results);
  } catch (error) {
    return {
      quarantine: {
        drawDate,
        archiveRelativePath: relativePath,
        archiveFileHash,
        reason: error instanceof Error ? error.message : String(error),
      },
    };
  }

  if (
    filenameHash !== null &&
    filenameHash !== parsed.contentHash.slice("sha256:".length).toLowerCase()
  ) {
    return {
      quarantine: {
        drawDate,
        archiveRelativePath: relativePath,
        archiveFileHash,
        reason: "ARCHIVE_FILENAME_HASH_SUFFIX_MISMATCH",
      },
    };
  }

  const calculatedContentHash = expectedContentHash(
    drawDate,
    validatedResults.sourceResults,
  );
  if (parsed.contentHash !== calculatedContentHash) {
    return {
      quarantine: {
        drawDate,
        archiveRelativePath: relativePath,
        archiveFileHash,
        reason: "ARCHIVE_CONTENT_HASH_MISMATCH",
      },
    };
  }

  const normalizedContentHash = expectedContentHash(
    drawDate,
    validatedResults.results,
  );
  return {
    record: {
      drawDate,
      archiveRelativePath: relativePath,
      archiveFileHash,
      contentHash: parsed.contentHash,
      normalizedContentHash,
      format: validatedResults.format,
      fetchedAt: parsed.fetchedAt,
      provider: "XoSoVN",
      sourceUrl: parsed.sourceUrl,
      upstreamOriginId: sourceUrl.origin,
      upstreamOriginEvidence: "OBSERVED_FROM_SOURCE_URL",
      resultCount: 27,
      sourceResults: validatedResults.sourceResults,
      results: validatedResults.results,
    },
  };
}

/**
 * Reads archive files without changing them. Recovery legacy values are
 * normalized in memory only; the original arrays and both hashes are retained.
 * Multiple files for one draw date are quarantined rather than silently selected.
 */
export async function readXSMBArchiveHistory(
  options: XSMBArchiveReaderOptions = {},
): Promise<XSMBArchiveReadResult> {
  const archiveDirectory = options.archiveDirectory ?? defaultArchiveDirectory();
  let names: string[];
  try {
    names = await readdir(archiveDirectory);
  } catch (error) {
    throw new Error(
      "XSMB archive directory cannot be read: " + archiveDirectory,
      { cause: error },
    );
  }

  const candidates = names
    .map((name) => ({ name, match: ARCHIVE_NAME_PATTERN.exec(name) }))
    .filter(
      (
        item,
      ): item is {
        readonly name: string;
        readonly match: RegExpExecArray;
      } => item.match !== null,
    )
    .sort((left, right) =>
      left.name < right.name ? -1 : left.name > right.name ? 1 : 0,
    );

  const validRecords: XSMBArchiveEvidenceRecord[] = [];
  const quarantined: XSMBArchiveQuarantineRecord[] = [];
  for (const candidate of candidates) {
    const inspected = await inspectArchiveFile(
      archiveDirectory,
      candidate.name,
      candidate.match[1]!,
    );
    if ("record" in inspected) validRecords.push(inspected.record);
    else quarantined.push(inspected.quarantine);
  }

  const grouped = new Map<string, XSMBArchiveEvidenceRecord[]>();
  for (const record of validRecords) {
    const group = grouped.get(record.drawDate) ?? [];
    group.push(record);
    grouped.set(record.drawDate, group);
  }

  const uniqueRecords: XSMBArchiveEvidenceRecord[] = [];
  for (const [drawDate, group] of grouped) {
    if (group.length === 1) {
      uniqueRecords.push(group[0]!);
      continue;
    }
    for (const item of group) {
      quarantined.push({
        drawDate,
        archiveRelativePath: item.archiveRelativePath,
        archiveFileHash: item.archiveFileHash,
        reason: "DUPLICATE_DRAW_DATE",
      });
    }
  }

  uniqueRecords.sort((left, right) =>
    left.drawDate < right.drawDate ? -1 : left.drawDate > right.drawDate ? 1 : 0,
  );
  return {
    archiveDirectory,
    records: uniqueRecords,
    quarantined,
    discoveredFileCount: candidates.length,
  };
}

function manifestHash(
  value: Omit<XSMBArchiveEvidenceManifest, "manifestHash">,
): string {
  return sha256(JSON.stringify(value));
}

export function verifyXSMBArchiveEvidenceManifest(
  manifest: XSMBArchiveEvidenceManifest,
): boolean {
  if (
    manifest.schemaVersion !== 1 ||
    manifest.kind !== "XSMB_ARCHIVE_EVIDENCE_MANIFEST" ||
    manifest.mode !== "LOCAL_ARCHIVE_RESEARCH" ||
    manifest.provenance !== "SINGLE_SOURCE_ARCHIVE" ||
    manifest.productionConsensusEligible !== false ||
    !Array.isArray(manifest.entries) ||
    !Array.isArray(manifest.quarantined) ||
    !SHA256_PATTERN.test(manifest.manifestHash)
  ) {
    return false;
  }
  const { manifestHash: suppliedHash, ...unsigned } = manifest;
  return manifestHash(unsigned) === suppliedHash;
}

/**
 * Writes a separate, create-only evidence manifest beside (never inside) the
 * archive directory. It records the observed HTTP origin but never claims that
 * it is a verified independent origin or a legal issuer identity.
 */
export async function createXSMBArchiveEvidenceManifest(
  options: XSMBArchiveEvidenceManifestOptions = {},
): Promise<{
  readonly manifest: XSMBArchiveEvidenceManifest;
  readonly manifestPath: string;
}> {
  const readResult = await readXSMBArchiveHistory(options);
  const generatedAt = (options.now ?? new Date()).toISOString();
  const dataRoot = dataDirectory(readResult.archiveDirectory);
  const manifestDirectory =
    options.manifestDirectory ?? join(dataRoot, "evidence-manifests");
  const manifestDirectoryRelative = relative(
    resolve(readResult.archiveDirectory),
    resolve(manifestDirectory),
  );
  if (
    manifestDirectoryRelative === "" ||
    (!isAbsolute(manifestDirectoryRelative) &&
      manifestDirectoryRelative !== ".." &&
      !manifestDirectoryRelative.startsWith(".." + sep))
  ) {
    throw new Error(
      "Evidence manifests must be stored outside the immutable archive directory.",
    );
  }
  const origins = [
    ...new Set(readResult.records.map((item) => item.upstreamOriginId)),
  ].sort();

  const unsignedManifest: Omit<
    XSMBArchiveEvidenceManifest,
    "manifestHash"
  > = {
    schemaVersion: 1,
    kind: "XSMB_ARCHIVE_EVIDENCE_MANIFEST",
    mode: "LOCAL_ARCHIVE_RESEARCH",
    provenance: "SINGLE_SOURCE_ARCHIVE",
    productionConsensusEligible: false,
    projectionVersion: XSMB_ARCHIVE_PROJECTION_VERSION,
    generatedAt,
    archiveDirectoryRelative:
      relative(dataRoot, readResult.archiveDirectory).split(sep).join("/"),
    observedUpstreamOrigins: origins,
    entries: readResult.records.map((item) => ({
      drawDate: item.drawDate,
      archiveRelativePath: item.archiveRelativePath,
      archiveFileHash: item.archiveFileHash,
      contentHash: item.contentHash,
      normalizedContentHash: item.normalizedContentHash,
      fetchedAt: item.fetchedAt,
      provider: item.provider,
      sourceUrl: item.sourceUrl,
      upstreamOriginId: item.upstreamOriginId,
      upstreamOriginEvidence: item.upstreamOriginEvidence,
      archiveFormat: item.format,
      projectionVersion: XSMB_ARCHIVE_PROJECTION_VERSION,
      resultCount: item.resultCount,
    })),
    quarantined: [...readResult.quarantined],
  };
  const manifest: XSMBArchiveEvidenceManifest = {
    ...unsignedManifest,
    manifestHash: manifestHash(unsignedManifest),
  };

  await mkdir(manifestDirectory, { recursive: true });
  const filename =
    "xsmb-evidence-manifest-" +
    (options.now ?? new Date()).getTime() +
    "-" +
    randomUUID() +
    ".json";
  const manifestPath = join(manifestDirectory, filename);
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", {
    encoding: "utf8",
    flag: "wx",
  });

  return { manifest, manifestPath };
}
