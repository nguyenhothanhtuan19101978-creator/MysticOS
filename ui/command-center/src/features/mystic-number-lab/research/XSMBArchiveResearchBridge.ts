import {
    buildCooccurrenceGraph,
    type CooccurrenceGraphResult
} from "./CooccurrenceGraph.js";

import {
    calculateMultiChannelSSA,
    type MSSAResult
} from "./MultiChannelSingularSpectrumAnalysis.js";

import {
    XSMB_ARCHIVE_EXPECTED_RESULT_COUNT,
    XSMB_ARCHIVE_RESEARCH_TIER_IDS,
    type XSMBArchiveResearchDataset,
    type XSMBArchiveResearchRecord,
    type XSMBArchiveTierId
} from "./XSMBArchiveResearchDataset.js";

const XSMB_ARCHIVE_TIER_COUNTS: Readonly<Record<XSMBArchiveTierId, number>> = {
  db: 1,
  g1: 1,
  g2: 2,
  g3: 6,
  g4: 4,
  g5: 6,
  g6: 3,
  g7: 4,
};

const XSMB_ARCHIVE_GRAPH_TIER_IDS = new Set<XSMBArchiveTierId>([
  "g2",
  "g3",
  "g4",
  "g5",
  "g6",
  "g7",
]);

const MSSA_ALPHABET = Object.freeze(
  Array.from({ length: 100 }, (_, index) => String(index).padStart(2, "0")),
);

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;

export const XSMB_ARCHIVE_HMM_STATUS = "NOT_RUN_REGISTRY_UNAVAILABLE" as const;

export interface XSMBArchiveChronologicalObservation {
  readonly sequenceIndex: number;
  readonly drawId: string;
  readonly drawDate: string;
  readonly withinDrawPosition: number;
  /** Canonical two-digit value used by MSSA and graph research. */
  readonly value: string;
  /** Exact tier-width value retained in the source archive. */
  readonly archiveValue: string;
}

export interface XSMBArchiveTierSeries {
  readonly datasetId: string;
  readonly datasetContentHash: string;
  readonly streamId: string;
  readonly tierId: XSMBArchiveTierId;
  /** One-based result position within the prize tier. */
  readonly position: number;
  readonly observationCount: number;
  readonly observations: readonly XSMBArchiveChronologicalObservation[];
  readonly values: readonly string[];
}

export interface XSMBArchiveTierPositionResearchResult {
  readonly position: number;
  readonly series: XSMBArchiveTierSeries;
  readonly mssa: MSSAResult | null;
  readonly mssaStatus: "COMPLETED" | "NOT_RUN_INSUFFICIENT_OBSERVATIONS";
}

export interface XSMBArchiveTierResearchResult {
  readonly tierId: XSMBArchiveTierId;
  /** Each result ordinal is analyzed as an independent chronological stream. */
  readonly positionResults: readonly XSMBArchiveTierPositionResearchResult[];
  readonly cooccurrenceGraph: CooccurrenceGraphResult | null;
  readonly cooccurrenceGraphStatus:
    "COMPLETED" | "NOT_RUN_INSUFFICIENT_ELIGIBLE_DRAWS";
}

export interface XSMBArchiveResearchBridgeResult {
  readonly schemaVersion: 1;
  readonly mode: "LOCAL_ARCHIVE_RESEARCH";
  readonly provenance: "SINGLE_SOURCE_ARCHIVE";
  readonly productionConsensusEligible: false;
  readonly datasetId: string;
  readonly datasetContentHash: string;
  readonly manifestHash: string;
  readonly sourceId: string;
  readonly recordCount: number;
  readonly resultCount: number;
  readonly tierResults: readonly XSMBArchiveTierResearchResult[];
  readonly hmm: {
    readonly status: typeof XSMB_ARCHIVE_HMM_STATUS;
    readonly reason: string;
  };
  readonly limitations: readonly string[];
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

function normalizeTwoDigitValue(
  value: string,
  tierId: XSMBArchiveTierId,
): string {
  if (!/^\d+$/.test(value) || value.length < 2) {
    throw new Error(
      "Archive value in tier " +
        tierId +
        " cannot be normalized to a two-digit value.",
    );
  }

  return value.slice(-2);
}

function assertRecordResults(record: XSMBArchiveResearchRecord): void {
  if (
    !record ||
    typeof record !== "object" ||
    !record.manifest ||
    !SHA256_PATTERN.test(record.manifest.archiveFileHash) ||
    !SHA256_PATTERN.test(record.manifest.contentHash) ||
    !SHA256_PATTERN.test(record.manifest.normalizedContentHash)
  ) {
    throw new Error("Archive research record has invalid manifest evidence.");
  }

  if (
    !Array.isArray(record.projectedResults) ||
    record.projectedResults.length !== XSMB_ARCHIVE_EXPECTED_RESULT_COUNT
  ) {
    throw new Error(
      "Archive research record must contain exactly 27 projected results.",
    );
  }

  let projectedIndex = 0;

  for (const tierId of XSMB_ARCHIVE_RESEARCH_TIER_IDS) {
    const values = record.results[tierId];

    if (
      !Array.isArray(values) ||
      values.length !== XSMB_ARCHIVE_TIER_COUNTS[tierId]
    ) {
      throw new Error(
        "Archive research record has invalid values or cardinality for tier " +
          tierId +
          ".",
      );
    }

    for (
      let position = 0;
      position < XSMB_ARCHIVE_TIER_COUNTS[tierId];
      position += 1
    ) {
      const value = values[position];
      const projected = record.projectedResults[projectedIndex];

      if (
        typeof value !== "string" ||
        !/^\d+$/.test(value) ||
        !projected ||
        projected.resultId !== tierId + "-" + (position + 1) ||
        projected.tierId !== tierId ||
        projected.ordinal !== position + 1 ||
        projected.value !== value
      ) {
        throw new Error(
          "Archive research projected result does not match tier " +
            tierId +
            " position " +
            (position + 1) +
            ".",
        );
      }

      normalizeTwoDigitValue(value, tierId);
      projectedIndex += 1;
    }
  }

  if (projectedIndex !== XSMB_ARCHIVE_EXPECTED_RESULT_COUNT) {
    throw new Error(
      "Archive research record does not account for all 27 results.",
    );
  }
}

async function verifyDatasetHashes(
  dataset: XSMBArchiveResearchDataset,
): Promise<void> {
  if (
    !dataset ||
    dataset.schemaVersion !== 1 ||
    dataset.mode !== "LOCAL_ARCHIVE_RESEARCH" ||
    dataset.provenance !== "SINGLE_SOURCE_ARCHIVE" ||
    dataset.productionConsensusEligible !== false
  ) {
    throw new Error(
      "The supplied dataset is not a local single-source archive dataset.",
    );
  }

  if (
    !SHA256_PATTERN.test(dataset.contentHash) ||
    !SHA256_PATTERN.test(dataset.manifestHash)
  ) {
    throw new Error("Archive research dataset hashes are invalid.");
  }

  if (
    !Array.isArray(dataset.records) ||
    dataset.records.length === 0 ||
    dataset.recordCount !== dataset.records.length ||
    dataset.resultCount !==
      dataset.recordCount * XSMB_ARCHIVE_EXPECTED_RESULT_COUNT
  ) {
    throw new Error(
      "Archive research dataset has no complete record collection.",
    );
  }

  for (const record of dataset.records) {
    assertRecordResults(record);
  }

  const sortedRecords = [...dataset.records].sort((left, right) =>
    compareStable(left.drawDate, right.drawDate),
  );

  const seenDrawIds = new Set<string>();
  const seenDrawDates = new Set<string>();

  for (const record of sortedRecords) {
    if (
      typeof record.drawId !== "string" ||
      record.drawId.trim().length === 0 ||
      seenDrawIds.has(record.drawId) ||
      seenDrawDates.has(record.drawDate)
    ) {
      throw new Error(
        "Archive research dataset contains duplicate or invalid draw identity.",
      );
    }

    seenDrawIds.add(record.drawId);
    seenDrawDates.add(record.drawDate);
  }

  /*
   * manifestHash identifies the complete evidence manifest, including its
   * metadata and quarantine records. The bridge receives only the dataset
   * records, not the complete manifest payload, so it must not recompute
   * manifestHash from the entries alone.
   *
   * The exporter verifies the complete manifest with
   * verifyXSMBArchiveEvidenceManifest() before constructing this dataset.
   * The dataset content hash below binds the manifestHash and record entries.
   */

  const contentPayload = {
    schemaVersion: dataset.schemaVersion,
    datasetId: dataset.datasetId,
    mode: dataset.mode,
    provenance: dataset.provenance,
    productionConsensusEligible: false as const,
    source: dataset.source,
    manifestHash: dataset.manifestHash,
    dateRange: dataset.dateRange,
    recordCount: dataset.recordCount,
    resultCount: dataset.resultCount,
    records: sortedRecords,
  };

  const calculatedContentHash = await sha256(canonicalize(contentPayload));

  if (calculatedContentHash !== dataset.contentHash) {
    throw new Error(
      "Archive research dataset content hash verification failed.",
    );
  }
}

function buildTierPositionSeries(
  dataset: XSMBArchiveResearchDataset,
  tierId: XSMBArchiveTierId,
  position: number,
): XSMBArchiveTierSeries {
  const records = [...dataset.records].sort((left, right) =>
    compareStable(left.drawDate, right.drawDate),
  );

  const observations: XSMBArchiveChronologicalObservation[] = [];

  for (const record of records) {
    const archiveValue = record.results[tierId][position - 1];

    if (typeof archiveValue !== "string") {
      throw new Error(
        "Archive record is missing tier " +
          tierId +
          " position " +
          position +
          ".",
      );
    }

    observations.push({
      sequenceIndex: observations.length,
      drawId: record.drawId,
      drawDate: record.drawDate,
      withinDrawPosition: position,
      value: normalizeTwoDigitValue(archiveValue, tierId),
      archiveValue,
    });
  }

  return Object.freeze({
    datasetId: dataset.datasetId,
    datasetContentHash: dataset.contentHash,
    streamId:
      "LOCAL_ARCHIVE:" +
      dataset.source.sourceId +
      ":" +
      tierId +
      ":POSITION:" +
      position,
    tierId,
    position,
    observationCount: observations.length,
    observations: Object.freeze(observations),
    values: Object.freeze(observations.map((item) => item.value)),
  });
}

function buildTierPositionResearch(
  dataset: XSMBArchiveResearchDataset,
  tierId: XSMBArchiveTierId,
  position: number,
): XSMBArchiveTierPositionResearchResult {
  const series = buildTierPositionSeries(dataset, tierId, position);

  const mssa =
    series.observationCount >= 8
      ? calculateMultiChannelSSA(series.values)
      : null;

  return Object.freeze({
    position,
    series,
    mssa,
    mssaStatus: mssa ? "COMPLETED" : "NOT_RUN_INSUFFICIENT_OBSERVATIONS",
  });
}

function buildTierGraph(
  dataset: XSMBArchiveResearchDataset,
  tierId: XSMBArchiveTierId,
): {
  readonly graph: CooccurrenceGraphResult | null;
  readonly status: "COMPLETED" | "NOT_RUN_INSUFFICIENT_ELIGIBLE_DRAWS";
} {
  if (!XSMB_ARCHIVE_GRAPH_TIER_IDS.has(tierId)) {
    return {
      graph: null,
      status: "NOT_RUN_INSUFFICIENT_ELIGIBLE_DRAWS",
    };
  }

  const scopeId = "LOCAL_ARCHIVE:" + dataset.source.sourceId + ":" + tierId;

  /*
   * Keep every validated archive draw in the graph input.
   * The graph implementation uses draws.length as its normalization
   * denominator. A draw with one unique symbol contributes no edge,
   * but it remains part of the eligible-draw population.
   */
  const draws = [...dataset.records]
    .sort((left, right) => compareStable(left.drawDate, right.drawDate))
    .map((record) => ({
      drawId: record.drawId,
      status: "validated" as const,
      scopeId,
      symbols: [
        ...new Set(
          record.results[tierId].map((value) =>
            normalizeTwoDigitValue(value, tierId),
          ),
        ),
      ],
    }));

  if (draws.length === 0) {
    return {
      graph: null,
      status: "NOT_RUN_INSUFFICIENT_ELIGIBLE_DRAWS",
    };
  }

  return {
    graph: buildCooccurrenceGraph({
      draws,
      nodeUniverse: MSSA_ALPHABET,
      scopeId,
    }),
    status: "COMPLETED",
  };
}

export async function buildXSMBArchiveResearchBridge(
  dataset: XSMBArchiveResearchDataset,
): Promise<XSMBArchiveResearchBridgeResult> {
  await verifyDatasetHashes(dataset);

  const tierResults: XSMBArchiveTierResearchResult[] = [];

  for (const tierId of XSMB_ARCHIVE_RESEARCH_TIER_IDS) {
    const positionResults: XSMBArchiveTierPositionResearchResult[] = [];

    for (
      let position = 1;
      position <= XSMB_ARCHIVE_TIER_COUNTS[tierId];
      position += 1
    ) {
      positionResults.push(
        buildTierPositionResearch(dataset, tierId, position),
      );
    }

    const graphResult = buildTierGraph(dataset, tierId);

    tierResults.push(
      Object.freeze({
        tierId,
        positionResults: Object.freeze(positionResults),
        cooccurrenceGraph: graphResult.graph,
        cooccurrenceGraphStatus: graphResult.status,
      }),
    );
  }

  return Object.freeze({
    schemaVersion: 1,
    mode: "LOCAL_ARCHIVE_RESEARCH",
    provenance: "SINGLE_SOURCE_ARCHIVE",
    productionConsensusEligible: false,
    datasetId: dataset.datasetId,
    datasetContentHash: dataset.contentHash,
    manifestHash: dataset.manifestHash,
    sourceId: dataset.source.sourceId,
    recordCount: dataset.recordCount,
    resultCount: dataset.resultCount,
    tierResults: Object.freeze(tierResults),
    hmm: Object.freeze({
      status: XSMB_ARCHIVE_HMM_STATUS,
      reason:
        "A validated HMM parameter registry and externally verified parameter SHA-256 are unavailable.",
    }),
    limitations: Object.freeze([
      "This artifact is derived from one local archive source and is not independent-source consensus evidence.",
      "Production consensus eligibility is explicitly false; the production minIndependentOrigins gate is unchanged.",
      "The archive is read-only. Legacy normalization is performed in memory and does not modify archive files.",
      "Each prize-tier result position is analyzed as an independent chronological MSSA stream; positions are not concatenated into one sequence.",
      "MSSA input values are normalized to their final two decimal digits with leading zeroes preserved.",
      "MSSA output is descriptive reconstruction only and is not a forecast or probability distribution.",
      "Co-occurrence graphs use normalized two-digit symbols and a fixed 00–99 node universe.",
      "All validated draws in G2–G7 remain in the graph normalization denominator, including draws with only one unique normalized symbol.",
      "Co-occurrence graphs describe within-draw topology only; they do not establish causation, prediction, or statistical significance.",
      "Co-occurrence graphs are constructed only for tiers G2 through G7, which contain multiple results per draw.",
      "HMM execution is not performed because a validated parameter registry and externally verified parameter hash are unavailable.",
    ]),
  });
}
