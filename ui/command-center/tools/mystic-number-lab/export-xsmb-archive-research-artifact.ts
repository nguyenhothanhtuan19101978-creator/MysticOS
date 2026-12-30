import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import {
  XSMB_ARCHIVE_PROJECTION_VERSION,
  XSMB_ARCHIVE_TIER_IDS,
  createXSMBArchiveEvidenceManifest,
  readXSMBArchiveHistory,
  verifyXSMBArchiveEvidenceManifest,
  type XSMBArchiveEvidenceManifestEntry,
  type XSMBArchiveEvidenceRecord,
} from "./xsmb-archive-reader.js";
import { buildXSMBArchiveResearchBridge } from "../../src/features/mystic-number-lab/research/XSMBArchiveResearchBridge.js";
import {
  createXSMBArchiveResearchDataset,
  type XSMBArchiveManifestEntry,
  type XSMBArchiveResearchRecord,
  type XSMBArchiveSource,
  type XSMBArchiveTierResults,
} from "../../src/features/mystic-number-lab/research/XSMBArchiveResearchDataset.js";

interface CliOptions {
  readonly archiveDirectory?: string;
  readonly outputDirectory?: string;
}

interface ArchiveManifestResult {
  readonly manifest: Awaited<
    ReturnType<typeof createXSMBArchiveEvidenceManifest>
  >["manifest"];
  readonly manifestPath: string;
}

function parseArguments(args: readonly string[]): CliOptions {
  const options: {
    archiveDirectory?: string;
    outputDirectory?: string;
  } = {};

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];

    if (argument === "--archive-dir") {
      const value = args[index + 1];

      if (!value || value.startsWith("--")) {
        throw new Error("--archive-dir requires a directory path.");
      }

      options.archiveDirectory = resolve(value);
      index += 1;
      continue;
    }

    if (argument === "--output-dir") {
      const value = args[index + 1];

      if (!value || value.startsWith("--")) {
        throw new Error("--output-dir requires a directory path.");
      }

      options.outputDirectory = resolve(value);
      index += 1;
      continue;
    }

    throw new Error("Unknown argument: " + argument);
  }

  return options;
}

function sha256(value: string): string {
  return "sha256:" + createHash("sha256").update(value, "utf8").digest("hex");
}

function canonicalize(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return "[" + value.map((item) => canonicalize(item)).join(",") + "]";
  }

  const object = value as Record<string, unknown>;
  const keys = Object.keys(object).sort();

  return (
    "{" +
    keys
      .map((key) => JSON.stringify(key) + ":" + canonicalize(object[key]))
      .join(",") +
    "}"
  );
}

function isDirectoryInside(
  candidateDirectory: string,
  parentDirectory: string,
): boolean {
  const candidate = resolve(candidateDirectory);
  const parent = resolve(parentDirectory);
  const relativePath = relative(parent, candidate);

  return (
    relativePath === "" ||
    (!isAbsolute(relativePath) &&
      relativePath !== ".." &&
      !relativePath.startsWith(".." + sep))
  );
}

function assertOutputOutsideArchive(
  outputDirectory: string,
  archiveDirectory: string,
): void {
  if (
    isDirectoryInside(outputDirectory, archiveDirectory) ||
    isDirectoryInside(archiveDirectory, outputDirectory)
  ) {
    throw new Error(
      "Research artifacts and the immutable archive must use separate directory trees.",
    );
  }
}

function toManifestEntry(
  entry: XSMBArchiveEvidenceManifestEntry,
): XSMBArchiveManifestEntry {
  return {
    drawDate: entry.drawDate,
    archiveRelativePath: entry.archiveRelativePath,
    archiveFileHash: entry.archiveFileHash,
    contentHash: entry.contentHash,
    normalizedContentHash: entry.normalizedContentHash,
    fetchedAt: entry.fetchedAt,
    provider: entry.provider,
    sourceUrl: entry.sourceUrl,
    upstreamOriginId: entry.upstreamOriginId,
    upstreamOriginEvidence: entry.upstreamOriginEvidence,
    archiveFormat: entry.archiveFormat,
    projectionVersion: entry.projectionVersion,
    resultCount: entry.resultCount,
  };
}

function createOriginalResults(
  archiveRecord: XSMBArchiveEvidenceRecord,
): XSMBArchiveTierResults {
  return Object.freeze({
    db: Object.freeze([...archiveRecord.sourceResults.db]),
    g1: Object.freeze([...archiveRecord.sourceResults.g1]),
    g2: Object.freeze([...archiveRecord.sourceResults.g2]),
    g3: Object.freeze([...archiveRecord.sourceResults.g3]),
    g4: Object.freeze([...archiveRecord.sourceResults.g4]),
    g5: Object.freeze([...archiveRecord.sourceResults.g5]),
    g6: Object.freeze([...archiveRecord.sourceResults.g6]),
    g7: Object.freeze([...archiveRecord.sourceResults.g7]),
  });
}

function createNormalizedResults(
  archiveRecord: XSMBArchiveEvidenceRecord,
): XSMBArchiveTierResults {
  return Object.freeze({
    db: Object.freeze([...archiveRecord.results.db]),
    g1: Object.freeze([...archiveRecord.results.g1]),
    g2: Object.freeze([...archiveRecord.results.g2]),
    g3: Object.freeze([...archiveRecord.results.g3]),
    g4: Object.freeze([...archiveRecord.results.g4]),
    g5: Object.freeze([...archiveRecord.results.g5]),
    g6: Object.freeze([...archiveRecord.results.g6]),
    g7: Object.freeze([...archiveRecord.results.g7]),
  });
}

function createResearchRecord(
  archiveRecord: XSMBArchiveEvidenceRecord,
  manifestEntry: XSMBArchiveEvidenceManifestEntry,
): XSMBArchiveResearchRecord {
  if (archiveRecord.drawDate !== manifestEntry.drawDate) {
    throw new Error("Archive record and manifest draw dates do not match.");
  }

  if (
    archiveRecord.archiveRelativePath !== manifestEntry.archiveRelativePath ||
    archiveRecord.archiveFileHash !== manifestEntry.archiveFileHash ||
    archiveRecord.contentHash !== manifestEntry.contentHash ||
    archiveRecord.normalizedContentHash !==
      manifestEntry.normalizedContentHash ||
    archiveRecord.fetchedAt !== manifestEntry.fetchedAt ||
    archiveRecord.provider !== manifestEntry.provider ||
    archiveRecord.sourceUrl !== manifestEntry.sourceUrl ||
    archiveRecord.upstreamOriginId !== manifestEntry.upstreamOriginId ||
    archiveRecord.upstreamOriginEvidence !==
      manifestEntry.upstreamOriginEvidence ||
    archiveRecord.format !== manifestEntry.archiveFormat ||
    manifestEntry.resultCount !== 27
  ) {
    throw new Error(
      "Archive record does not match its evidence manifest entry: " +
        archiveRecord.drawDate,
    );
  }

  const originalResults = createOriginalResults(archiveRecord);
  const results = createNormalizedResults(archiveRecord);

  const projectedResults = XSMB_ARCHIVE_TIER_IDS.flatMap((tierId) =>
    results[tierId].map((value, index) => ({
      resultId: tierId + "-" + String(index + 1),
      tierId,
      ordinal: index + 1,
      value,
    })),
  );

  if (projectedResults.length !== 27) {
    throw new Error(
      "Archive record must contain exactly 27 projected results: " +
        archiveRecord.drawDate,
    );
  }

  return Object.freeze({
    drawId: "xsmb-" + archiveRecord.drawDate,
    drawDate: archiveRecord.drawDate,
    resultCount: 27,
    originalResults,
    results,
    projectedResults: Object.freeze(projectedResults),
    manifest: toManifestEntry(manifestEntry),
  });
}

function createSourceDescriptor(
  records: readonly XSMBArchiveEvidenceRecord[],
): XSMBArchiveSource {
  if (records.length === 0) {
    throw new Error(
      "At least one archive record is required to define its source.",
    );
  }

  const first = records[0]!;

  for (const record of records) {
    if (
      record.provider !== first.provider ||
      record.upstreamOriginId !== first.upstreamOriginId ||
      record.upstreamOriginEvidence !== first.upstreamOriginEvidence
    ) {
      throw new Error(
        "Archive records do not share one consistent provider and observed upstream origin.",
      );
    }

    let recordUrl: URL;
    let firstUrl: URL;

    try {
      recordUrl = new URL(record.sourceUrl);
      firstUrl = new URL(first.sourceUrl);
    } catch {
      throw new Error("Archive record contains an invalid source URL.");
    }

    if (recordUrl.origin !== firstUrl.origin) {
      throw new Error(
        "Archive records contain inconsistent source URL origins.",
      );
    }
  }

  return Object.freeze({
    sourceId: "xosovnm-xsmb-archive",
    provider: first.provider,
    sourceUrl: new URL(first.sourceUrl).origin,
    upstreamOriginId: first.upstreamOriginId,
    upstreamOriginEvidence: first.upstreamOriginEvidence,
  });
}

function createDatasetId(
  manifestHash: string,
  records: readonly XSMBArchiveEvidenceRecord[],
): string {
  if (records.length === 0) {
    throw new Error(
      "At least one archive record is required to create a dataset ID.",
    );
  }

  const sortedRecords = [...records].sort((left, right) =>
    left.drawDate < right.drawDate
      ? -1
      : left.drawDate > right.drawDate
        ? 1
        : 0,
  );

  const firstDate = sortedRecords[0]!.drawDate;
  const lastDate = sortedRecords[sortedRecords.length - 1]!.drawDate;

  return [
    "xsmb-local-archive",
    firstDate,
    lastDate,
    manifestHash.slice("sha256:".length, "sha256:".length + 16),
  ].join("-");
}

async function writeArtifact(
  outputDirectory: string,
  artifact: unknown,
): Promise<string> {
  await mkdir(outputDirectory, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = "xsmb-archive-research-" + timestamp + ".json";
  const outputPath = join(outputDirectory, filename);
  const serialized = JSON.stringify(artifact, null, 2) + "\n";

  await writeFile(outputPath, serialized, {
    encoding: "utf8",
    flag: "wx",
  });

  return outputPath;
}

export async function exportXSMBArchiveResearchArtifact(
  options: CliOptions = parseArguments(process.argv.slice(2)),
): Promise<{ readonly artifact: Record<string, unknown>; readonly outputPath: string }> {

  const manifestOptions = {
    ...(options.archiveDirectory
      ? { archiveDirectory: options.archiveDirectory }
      : {}),
  };

  const manifestResult: ArchiveManifestResult =
    await createXSMBArchiveEvidenceManifest(manifestOptions);

  if (!verifyXSMBArchiveEvidenceManifest(manifestResult.manifest)) {
    throw new Error(
      "Generated archive evidence manifest failed hash verification.",
    );
  }

  const archiveResult = await readXSMBArchiveHistory(manifestOptions);

  if (archiveResult.records.length === 0) {
    throw new Error(
      "No valid XSMB archive records are available for research.",
    );
  }

  if (archiveResult.records.length !== manifestResult.manifest.entries.length) {
    throw new Error(
      "Archive reader and evidence manifest returned different valid record counts.",
    );
  }

  const manifestEntriesByDate = new Map(
    manifestResult.manifest.entries.map((entry) => [entry.drawDate, entry]),
  );

  if (manifestEntriesByDate.size !== manifestResult.manifest.entries.length) {
    throw new Error("Evidence manifest contains duplicate archive draw dates.");
  }

  const records = archiveResult.records.map((archiveRecord) => {
    const manifestEntry = manifestEntriesByDate.get(archiveRecord.drawDate);

    if (!manifestEntry) {
      throw new Error(
        "No evidence manifest entry exists for archive date " +
          archiveRecord.drawDate,
      );
    }

    return createResearchRecord(archiveRecord, manifestEntry);
  });

  records.sort((left, right) =>
    left.drawDate < right.drawDate
      ? -1
      : left.drawDate > right.drawDate
        ? 1
        : 0,
  );

  const source = createSourceDescriptor(archiveResult.records);

  const datasetId = createDatasetId(
    manifestResult.manifest.manifestHash,
    archiveResult.records,
  );

  const dataset = await createXSMBArchiveResearchDataset({
    datasetId,
    source,
    manifestHash: manifestResult.manifest.manifestHash,
    records,
  });

  const bridge = await buildXSMBArchiveResearchBridge(dataset);

  const outputDirectory = resolve(
    options.outputDirectory ??
      join(dirname(archiveResult.archiveDirectory), "research-artifacts"),
  );

  assertOutputOutsideArchive(outputDirectory, archiveResult.archiveDirectory);

  const artifactPayload = {
    artifactSchemaVersion: 1,
    artifactKind: "XSMB_ARCHIVE_RESEARCH_ARTIFACT",
    generatedAt: new Date().toISOString(),
    archiveDirectory: archiveResult.archiveDirectory,
    evidenceManifestPath: manifestResult.manifestPath,
    evidenceManifestHash: manifestResult.manifest.manifestHash,
    archiveProjectionVersion: XSMB_ARCHIVE_PROJECTION_VERSION,
    archiveDiscoveredFileCount: archiveResult.discoveredFileCount,
    archiveValidRecordCount: archiveResult.records.length,
    archiveQuarantinedRecordCount: archiveResult.quarantined.length,
    archiveQuarantinedRecords: archiveResult.quarantined,
    dataset,
    research: bridge,
  };

  const artifactHash = sha256(canonicalize(artifactPayload));

  const artifact = {
    ...artifactPayload,
    artifactHash,
  };

  const outputPath = await writeArtifact(outputDirectory, artifact);

  process.stdout.write(
    "XSMB_ARCHIVE_RESEARCH_ARTIFACT=" +
      (archiveResult.quarantined.length === 0 ? "PASS" : "PARTIAL") +
      "\n",
  );

  process.stdout.write(
    "RECORDS=" +
      archiveResult.records.length +
      ";QUARANTINED=" +
      archiveResult.quarantined.length +
      ";RESULTS=" +
      dataset.resultCount +
      "\n",
  );

  process.stdout.write(
    "PROVENANCE=SINGLE_SOURCE_ARCHIVE;PRODUCTION_CONSENSUS=BLOCKED\n",
  );

  process.stdout.write("HMM=" + bridge.hmm.status + "\n");

  process.stdout.write(
    "MANIFEST_HASH=" + manifestResult.manifest.manifestHash + "\n",
  );

  process.stdout.write("DATASET_HASH=" + dataset.contentHash + "\n");

  process.stdout.write("ARTIFACT_HASH=" + artifactHash + "\n");

  process.stdout.write("ARTIFACT=" + outputPath + "\n");

  if (archiveResult.quarantined.length > 0) {
    process.exitCode = 1;
  }

  return { artifact, outputPath };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  await exportXSMBArchiveResearchArtifact();
}
