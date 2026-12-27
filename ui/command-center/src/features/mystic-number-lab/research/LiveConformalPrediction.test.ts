import { describe, expect, it } from "vitest";
import type { XSMBLiveResponse } from "../components/XSMBLiveDataContract";
import { createLiveConformalPredictionSet } from "./LiveConformalPrediction";

const hash = "sha256:" + "a".repeat(64);

function liveSource(
  sourceMode: XSMBLiveResponse["sourceMode"] = "LIVE",
): XSMBLiveResponse {
  return {
    sourceMode,
    snapshot: {
      schemaVersion: 1,
      source: "LIVE",
      sourceUrl: "https://api.xosovnm.net/v1/results",
      resultCount: 27,
      drawDate: "2026-12-27",
      fetchedAt: "2026-12-27T10:00:00.000Z",
      contentHash: hash,
      provider: "XoSoVN",
      results: {
        db: ["12345"],
        g1: ["23456"],
        g2: ["34567", "45678"],
        g3: ["10001", "10002", "10003", "10004", "10005", "10006"],
        g4: ["20001", "20002", "20003", "20004"],
        g5: ["30001", "30002", "30003", "30004", "30005", "30006"],
        g6: ["40001", "40002", "40003"],
        g7: ["50001", "50002", "50003", "50004"],
      },
    },
  };
}

const calibrationScores = Array.from({ length: 20 }, (_, index) => index + 1);
const candidates = [
  { candidateId: "a", label: "05", nonconformityScore: 5 },
  { candidateId: "b", label: "17", nonconformityScore: 17 },
  { candidateId: "c", label: "19", nonconformityScore: 19 },
  { candidateId: "d", label: "20", nonconformityScore: 20 },
];

function run(confidenceLevel: number) {
  return createLiveConformalPredictionSet({
    source: liveSource(),
    evaluationId: "live-conformal-test",
    version: "1.0.0",
    confidenceLevel,
    calibrationScores,
    candidates,
  });
}

describe("LiveConformalPrediction", () => {
  it("creates a smaller set at 80% than at 90% confidence for the same calibration", () => {
    const at80 = run(0.8);
    const at90 = run(0.9);

    expect(at80.status).toBe("ready");
    expect(at90.status).toBe("ready");

    if (at80.status !== "ready" || at90.status !== "ready") return;

    expect(at80.calibration.threshold).toBe(17);
    expect(at90.calibration.threshold).toBe(19);
    expect(at80.predictionSet.setSize).toBe(2);
    expect(at90.predictionSet.setSize).toBe(3);
  });

  it("defaults to no formal coverage claim for time-ordered observations", () => {
    const result = run(0.9);

    expect(result.status).toBe("ready");
    if (result.status !== "ready") return;

    expect(result.calibration.exchangeability).toBe("not-assumed");
    expect(result.calibration.coverageClaim).toBe("no-formal-coverage-claim");
  });

  it("fails closed for LOCAL and DEMO sources", () => {
    for (const sourceMode of ["LOCAL", "DEMO"] as const) {
      const result = createLiveConformalPredictionSet({
        source: liveSource(sourceMode),
        evaluationId: "blocked-source",
        version: "1.0.0",
        confidenceLevel: 0.8,
        calibrationScores,
        candidates,
      });

      expect(result.status).toBe("blocked");
    }
  });

  it("fails closed when the source snapshot or calibration data is missing", () => {
    const missingSnapshot: XSMBLiveResponse = {
      sourceMode: "LIVE",
      snapshot: null,
    };

    const noSnapshot = createLiveConformalPredictionSet({
      source: missingSnapshot,
      evaluationId: "missing-snapshot",
      version: "1.0.0",
      confidenceLevel: 0.8,
      calibrationScores,
      candidates,
    });

    const noCalibration = createLiveConformalPredictionSet({
      source: liveSource(),
      evaluationId: "missing-calibration",
      version: "1.0.0",
      confidenceLevel: 0.8,
      calibrationScores: [],
      candidates,
    });

    expect(noSnapshot.status).toBe("blocked");
    expect(noCalibration.status).toBe("blocked");
  });

  it("fails closed when the LIVE snapshot does not contain all 27 results", () => {
    const source = liveSource();
    const incompleteSource: XSMBLiveResponse = {
      ...source,
      snapshot: {
        ...source.snapshot!,
        results: {
          ...source.snapshot!.results,
          g7: [],
        },
      },
    };

    const result = createLiveConformalPredictionSet({
      source: incompleteSource,
      evaluationId: "incomplete-live",
      version: "1.0.0",
      confidenceLevel: 0.8,
      calibrationScores,
      candidates,
    });

    expect(result.status).toBe("blocked");
  });

  it("blocks invalid confidence levels and empty candidate sets", () => {
    expect(
      createLiveConformalPredictionSet({
        source: liveSource(),
        evaluationId: "invalid-confidence",
        version: "1.0.0",
        confidenceLevel: 1,
        calibrationScores,
        candidates,
      }).status,
    ).toBe("blocked");

    expect(
      createLiveConformalPredictionSet({
        source: liveSource(),
        evaluationId: "empty-candidates",
        version: "1.0.0",
        confidenceLevel: 0.8,
        calibrationScores,
        candidates: [],
      }).status,
    ).toBe("blocked");
  });
});
