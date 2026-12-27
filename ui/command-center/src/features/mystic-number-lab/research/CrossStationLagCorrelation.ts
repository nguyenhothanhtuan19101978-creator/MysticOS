import type {
  P4CanonicalSourceProjection,
  P4SourceSequence,
} from "./P4SourceProjection";

export type CrossStationRegion = "south" | "central" | "north";

export interface CrossStationProjectionSource {
  readonly region: CrossStationRegion;
  readonly projection: P4CanonicalSourceProjection;
  readonly sequence: P4SourceSequence;
}

export interface CrossStationLagCorrelationInput {
  /** Earlier-draw source: must be South or Central. */
  readonly earlyStation: CrossStationProjectionSource;
  /** Later-draw comparison source: must be XSMB / North. */
  readonly xsmb: CrossStationProjectionSource;
  /** Exact two-digit categorical symbol encoded as a binary occurrence. */
  readonly symbol: string;
  /** Lag in steps across the union of observed draw dates. */
  readonly lags: readonly number[];
  readonly minimumSampleSize?: number;
}

export interface CrossStationLagResult {
  readonly lagWindows: number;
  readonly pairedWindowCount: number;
  readonly correlation: number | null;
  readonly status: "ready" | "insufficient_sample";
  readonly reason: string | null;
}

export interface CrossStationLagCorrelationResult {
  readonly methodId: "cross-station-lag-correlation";
  readonly methodVersion: "1.0.0";
  readonly symbol: string;
  readonly earlyStationId: string;
  readonly xsmbStationId: string;
  readonly tierId: string;
  readonly withinDrawPosition: number;
  readonly windowUnit: "union-of-draw-dates";
  readonly results: readonly CrossStationLagResult[];
  readonly limitations: readonly string[];
}

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;

function isRealIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function validateSource(
  source: CrossStationProjectionSource,
  expectedRegion: "south" | "central" | "north",
  field: string,
): void {
  if (!source || source.region !== expectedRegion) {
    throw new Error(
      field + " must declare the expected " + expectedRegion + " region.",
    );
  }

  const { projection, sequence } = source;
  if (
    !projection ||
    projection.schemaVersion !== 1 ||
    projection.projectionId !== "consensus-tier-position-sequences-v1" ||
    !SHA256_PATTERN.test(projection.datasetContentHash) ||
    !projection.datasetId.trim() ||
    !projection.scopeId.trim() ||
    !Number.isSafeInteger(projection.eligibleDrawCount) ||
    projection.eligibleDrawCount < 1 ||
    !Array.isArray(projection.sequences)
  ) {
    throw new Error(field + " must contain a valid P4 canonical projection.");
  }

  if (
    !sequence ||
    !projection.sequences.includes(sequence) ||
    sequence.stationId.trim().length === 0 ||
    sequence.tierId.trim().length === 0 ||
    !Number.isSafeInteger(sequence.withinDrawPosition) ||
    sequence.withinDrawPosition < 0 ||
    !Array.isArray(sequence.observations) ||
    sequence.observationCount !== sequence.observations.length ||
    sequence.observationCount !== projection.eligibleDrawCount
  ) {
    throw new Error(
      field + " sequence must belong to its exact P4 projection.",
    );
  }

  const drawIds = new Set<string>();
  let previousDate = "";

  sequence.observations.forEach((observation, index) => {
    if (
      !observation ||
      observation.sequenceIndex !== index ||
      typeof observation.drawId !== "string" ||
      observation.drawId.trim().length === 0 ||
      !isRealIsoDate(observation.drawDate) ||
      !/^\d{2}$/.test(observation.value) ||
      drawIds.has(observation.drawId) ||
      observation.drawDate <= previousDate
    ) {
      throw new Error(
        field + " contains invalid or unordered P4 observations.",
      );
    }

    drawIds.add(observation.drawId);
    previousDate = observation.drawDate;
  });
}

function correlateBinaryEvents(
  early: readonly number[],
  xsmb: readonly number[],
): number | null {
  if (early.length !== xsmb.length || early.length < 2) return null;

  const meanEarly = early.reduce((sum, value) => sum + value, 0) / early.length;
  const meanXsmb = xsmb.reduce((sum, value) => sum + value, 0) / xsmb.length;

  let covariance = 0;
  let varianceEarly = 0;
  let varianceXsmb = 0;

  for (let index = 0; index < early.length; index += 1) {
    const left = early[index]! - meanEarly;
    const right = xsmb[index]! - meanXsmb;

    covariance += left * right;
    varianceEarly += left * left;
    varianceXsmb += right * right;
  }

  if (varianceEarly === 0 || varianceXsmb === 0) return null;

  return covariance / Math.sqrt(varianceEarly * varianceXsmb);
}

/**
 * Descriptive lag correlation of one categorical symbol's binary occurrence.
 * Lag k pairs earlyStation[i] with XSMB[i + k] on union-of-draw-date windows.
 * This is not a causal model and does not forecast lottery outcomes.
 */
export function calculateCrossStationLagCorrelation(
  input: CrossStationLagCorrelationInput,
): CrossStationLagCorrelationResult {
  if (!input || typeof input !== "object") {
    throw new Error("A cross-station lag correlation input is required.");
  }

  validateSource(
    input.earlyStation,
    input.earlyStation?.region as "south" | "central",
    "earlyStation",
  );
  if (
    input.earlyStation.region !== "south" &&
    input.earlyStation.region !== "central"
  ) {
    throw new Error("earlyStation must be from South or Central.");
  }
  validateSource(input.xsmb, "north", "xsmb");

  const earlySequence = input.earlyStation.sequence;
  const xsmbSequence = input.xsmb.sequence;

  if (earlySequence.stationId === xsmbSequence.stationId) {
    throw new Error("Cross-station analysis requires two distinct stations.");
  }

  if (
    earlySequence.tierId !== xsmbSequence.tierId ||
    earlySequence.withinDrawPosition !== xsmbSequence.withinDrawPosition
  ) {
    throw new Error(
      "Cross-station sequences must use the same tier and result position.",
    );
  }

  if (typeof input.symbol !== "string" || !/^\d{2}$/.test(input.symbol)) {
    throw new Error("symbol must be an exact two-digit categorical token.");
  }

  if (
    !Array.isArray(input.lags) ||
    input.lags.length === 0 ||
    input.lags.some((lag) => !Number.isSafeInteger(lag) || lag < 0) ||
    new Set(input.lags).size !== input.lags.length
  ) {
    throw new Error(
      "lags must be a non-empty list of unique non-negative integers.",
    );
  }

  const minimumSampleSize = input.minimumSampleSize ?? 8;
  if (!Number.isSafeInteger(minimumSampleSize) || minimumSampleSize < 3) {
    throw new Error("minimumSampleSize must be a safe integer of at least 3.");
  }

  const earlyByDate = new Map(
    earlySequence.observations.map((item) => [item.drawDate, item]),
  );
  const xsmbByDate = new Map(
    xsmbSequence.observations.map((item) => [item.drawDate, item]),
  );
  const windows = [
    ...new Set([...earlyByDate.keys(), ...xsmbByDate.keys()]),
  ].sort();

  const results = [...input.lags]
    .sort((left, right) => left - right)
    .map((lag): CrossStationLagResult => {
      const earlyEvents: number[] = [];
      const xsmbEvents: number[] = [];

      for (let index = 0; index + lag < windows.length; index += 1) {
        const earlyObservation = earlyByDate.get(windows[index]!);
        const xsmbObservation = xsmbByDate.get(windows[index + lag]!);

        if (!earlyObservation || !xsmbObservation) continue;

        earlyEvents.push(earlyObservation.value === input.symbol ? 1 : 0);
        xsmbEvents.push(xsmbObservation.value === input.symbol ? 1 : 0);
      }

      if (earlyEvents.length < minimumSampleSize) {
        return {
          lagWindows: lag,
          pairedWindowCount: earlyEvents.length,
          correlation: null,
          status: "insufficient_sample",
          reason:
            "Paired draw windows are below minimumSampleSize (" +
            minimumSampleSize +
            ").",
        };
      }

      const correlation = correlateBinaryEvents(earlyEvents, xsmbEvents);
      if (correlation === null) {
        return {
          lagWindows: lag,
          pairedWindowCount: earlyEvents.length,
          correlation: null,
          status: "insufficient_sample",
          reason: "At least one binary series has zero variance.",
        };
      }

      return {
        lagWindows: lag,
        pairedWindowCount: earlyEvents.length,
        correlation,
        status: "ready",
        reason: null,
      };
    });

  return {
    methodId: "cross-station-lag-correlation",
    methodVersion: "1.0.0",
    symbol: input.symbol,
    earlyStationId: earlySequence.stationId,
    xsmbStationId: xsmbSequence.stationId,
    tierId: earlySequence.tierId,
    withinDrawPosition: earlySequence.withinDrawPosition,
    windowUnit: "union-of-draw-dates",
    results: Object.freeze(results),
    limitations: [
      "Hai chữ số được mã hóa thành biến chỉ báo xuất hiện/không xuất hiện; không diễn giải theo thứ tự số học.",
      "Lag k ghép cửa sổ quay sớm i với cửa sổ XSMB i+k trên hợp các ngày quay đã quan sát.",
      "Tương quan chỉ mô tả liên hệ thống kê; không chứng minh quan hệ nhân quả hoặc khả năng dự báo.",
      "Kết quả không được nối vào bộ phát hành dự báo.",
    ],
  };
}
