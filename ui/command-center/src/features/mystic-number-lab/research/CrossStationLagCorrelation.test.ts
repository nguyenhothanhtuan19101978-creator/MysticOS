import { describe, expect, it } from "vitest";
import type {
  P4CanonicalSourceProjection,
  P4SourceSequence,
} from "./P4SourceProjection";
import {
  calculateCrossStationLagCorrelation,
  type CrossStationProjectionSource,
} from "./CrossStationLagCorrelation";

const hash = "sha256:" + "b".repeat(64);

function makeSource(
  stationId: string,
  region: "south" | "central" | "north",
  values: readonly string[],
): CrossStationProjectionSource {
  const observations = values.map((value, index) => {
    const day = String(index + 1).padStart(2, "0");
    return {
      sequenceIndex: index,
      drawId: stationId + "-" + day,
      drawDate: "2026-01-" + day,
      value,
    };
  });

  const sequence: P4SourceSequence = {
    stationId,
    tierId: "first",
    withinDrawPosition: 0,
    observationCount: observations.length,
    observations,
  };

  const projection: P4CanonicalSourceProjection = {
    schemaVersion: 1,
    projectionId: "consensus-tier-position-sequences-v1",
    datasetId: "dataset-" + stationId,
    datasetContentHash: hash,
    scopeId: "regional:lotto:" + stationId,
    window: {
      unit: "eligible-draws",
      startInclusive: 0,
      endExclusive: observations.length,
    },
    eligibleDrawCount: observations.length,
    sequences: [sequence],
  };

  return { region, projection, sequence };
}

const earlyPattern = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
const xsmbPattern = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1];

function symbols(pattern: readonly number[]): string[] {
  return pattern.map((value) => (value === 1 ? "07" : "12"));
}

describe("CrossStationLagCorrelation", () => {
  it("detects descriptive positive correlation at the configured draw-window lag", () => {
    const result = calculateCrossStationLagCorrelation({
      earlyStation: makeSource("south-a", "south", symbols(earlyPattern)),
      xsmb: makeSource("xsmb-a", "north", symbols(xsmbPattern)),
      symbol: "07",
      lags: [0, 1],
      minimumSampleSize: 8,
    });

    expect(result.results[0]).toMatchObject({
      lagWindows: 0,
      pairedWindowCount: 10,
      status: "ready",
      correlation: -1,
    });
    expect(result.results[1]).toMatchObject({
      lagWindows: 1,
      pairedWindowCount: 9,
      status: "ready",
      correlation: 1,
    });
    expect(result.limitations.join(" ")).toMatch(
      /không chứng minh quan hệ nhân quả/i,
    );
  });

  it("returns insufficient_sample when paired windows are below the configured minimum", () => {
    const result = calculateCrossStationLagCorrelation({
      earlyStation: makeSource("central-a", "central", symbols(earlyPattern)),
      xsmb: makeSource("xsmb-a", "north", symbols(xsmbPattern)),
      symbol: "07",
      lags: [1],
      minimumSampleSize: 10,
    });

    expect(result.results[0]).toMatchObject({
      pairedWindowCount: 9,
      correlation: null,
      status: "insufficient_sample",
    });
  });

  it("returns insufficient_sample for a zero-variance binary series", () => {
    const constant = Array.from({ length: 10 }, () => "07");
    const result = calculateCrossStationLagCorrelation({
      earlyStation: makeSource("south-a", "south", constant),
      xsmb: makeSource("xsmb-a", "north", constant),
      symbol: "07",
      lags: [0],
    });

    expect(result.results[0]).toMatchObject({
      pairedWindowCount: 10,
      correlation: null,
      status: "insufficient_sample",
    });
  });

  it("rejects an early station outside South/Central and a non-North XSMB source", () => {
    const early = makeSource("south-a", "south", symbols(earlyPattern));
    const xsmb = makeSource("xsmb-a", "north", symbols(xsmbPattern));

    expect(() =>
      calculateCrossStationLagCorrelation({
        earlyStation: { ...early, region: "north" },
        xsmb,
        symbol: "07",
        lags: [0],
      }),
    ).toThrow(/earlyStation must be from South or Central/i);

    expect(() =>
      calculateCrossStationLagCorrelation({
        earlyStation: early,
        xsmb: { ...xsmb, region: "central" },
        symbol: "07",
        lags: [0],
      }),
    ).toThrow(/expected north region/i);
  });

  it("rejects mismatched tier positions, invalid symbols and duplicate lags", () => {
    const early = makeSource("south-a", "south", symbols(earlyPattern));
    const xsmb = makeSource("xsmb-a", "north", symbols(xsmbPattern));
    const wrongPosition: P4SourceSequence = {
      ...xsmb.sequence,
      withinDrawPosition: 1,
    };
    const wrongProjection: P4CanonicalSourceProjection = {
      ...xsmb.projection,
      sequences: [wrongPosition],
    };

    expect(() =>
      calculateCrossStationLagCorrelation({
        earlyStation: early,
        xsmb: { ...xsmb, projection: wrongProjection, sequence: wrongPosition },
        symbol: "07",
        lags: [0],
      }),
    ).toThrow(/same tier and result position/i);

    expect(() =>
      calculateCrossStationLagCorrelation({
        earlyStation: early,
        xsmb,
        symbol: "7",
        lags: [0],
      }),
    ).toThrow(/two-digit/i);

    expect(() =>
      calculateCrossStationLagCorrelation({
        earlyStation: early,
        xsmb,
        symbol: "07",
        lags: [0, 0],
      }),
    ).toThrow(/unique non-negative/i);
  });
});
