import { describe, expect, it } from "vitest";
import {
  calculateMultiChannelSSA,
  MSSA_ALPHABET,
  MSSA_METHOD_ID,
  MSSA_METHOD_VERSION,
} from "./MultiChannelSingularSpectrumAnalysis";

describe("MultiChannelSingularSpectrumAnalysis", () => {
  it("preserves the categorical alphabet and reconstructs a time-aligned 100-channel matrix", () => {
    const values = ["00", "01", "00", "99", "08", "00", "08", "99"];
    const result = calculateMultiChannelSSA(values, {
      windowLength: 3,
      maximumComponents: 4,
      retainedEnergy: 0.8,
    });

    expect(MSSA_ALPHABET).toHaveLength(100);
    expect(result.methodId).toBe(MSSA_METHOD_ID);
    expect(result.methodVersion).toBe(MSSA_METHOD_VERSION);
    expect(result.observationCount).toBe(values.length);
    expect(result.channelCount).toBe(100);
    expect(result.trajectoryColumnCount).toBe(6);
    expect(result.reconstruction).toHaveLength(values.length);
    expect(result.reconstruction.every((row) => row.length === 100)).toBe(true);
    expect(
      result.eigenvalues.every((value) => Number.isFinite(value) && value >= 0),
    ).toBe(true);
    expect(result.retainedEnergy).toBeGreaterThan(0);
    expect(result.retainedEnergy).toBeLessThanOrEqual(1 + 1e-10);
    expect(result.limitations.join(" ")).toContain(
      "does not produce a forecast",
    );
  });

  it("rejects ordinal/numeric tokens, short sequences and invalid window policies", () => {
    expect(() =>
      calculateMultiChannelSSA(["1", "2", "3", "4", "5", "6", "7", "8"]),
    ).toThrow(/00..99/);
    expect(() => calculateMultiChannelSSA(["00", "01", "02"])).toThrow(
      /at least 8/,
    );
    expect(() =>
      calculateMultiChannelSSA(
        ["00", "01", "02", "03", "04", "05", "06", "07"],
        { windowLength: 5 },
      ),
    ).toThrow(/windowLength/);
  });

  it("is deterministic for identical ordered categorical observations", () => {
    const values = ["00", "01", "00", "99", "08", "00", "08", "99"];
    expect(calculateMultiChannelSSA(values)).toEqual(
      calculateMultiChannelSSA(values),
    );
  });
});
