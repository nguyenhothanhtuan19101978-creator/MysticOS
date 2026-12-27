import { describe, expect, it } from "vitest";
import { deriveIChing64Hexagram } from "./IChing64HexagramEngine";
import {
  buildLayeredEnsembleScores,
  normalizeLayeredEnsembleWeights,
  normalizeMinMaxScores,
  selectStrongestGraphPair,
  type LayeredEnsembleWeights,
} from "./MysticNumberLabEnsembleScoring";

const values = Array.from({ length: 100 }, (_, index) => index);
const graphNodes = [
  { symbol: "01", degree: 1, strength: 3, localClusteringCoefficient: 0 },
  { symbol: "02", degree: 1, strength: 3, localClusteringCoefficient: 0 },
  { symbol: "03", degree: 0, strength: 0, localClusteringCoefficient: 0 },
];

const ichingResult = deriveIChing64Hexagram({
  drawDate: "2026-12-27",
  specialPrize: "12345",
  firstPrize: "67890",
});

if (ichingResult.status !== "ready") {
  throw new Error("I-Ching fixture must be ready.");
}

const weights: LayeredEnsembleWeights = {
  mssa: 0.4,
  hmm: 0,
  graph: 0.6,
  iching: 0,
};

describe("MysticNumberLabEnsembleScoring", () => {
  it("normalizes 100-symbol vectors with deterministic min-max scaling", () => {
    const normalized = normalizeMinMaxScores(values);
    expect(normalized).not.toBeNull();
    expect(normalized?.[0]).toBe(0);
    expect(normalized?.[50]).toBeCloseTo(50 / 99, 12);
    expect(normalized?.[99]).toBe(1);
  });

  it("returns an all-zero vector for a flat channel and rejects malformed vectors", () => {
    expect(normalizeMinMaxScores(Array.from({ length: 100 }, () => 5))).toEqual(
      Array.from({ length: 100 }, () => 0),
    );
    expect(normalizeMinMaxScores([1, 2, 3])).toBeNull();
    expect(
      normalizeMinMaxScores(
        Array.from({ length: 100 }, (_, index) =>
          index === 50 ? Number.NaN : index,
        ),
      ),
    ).toBeNull();
  });

  it("normalizes active available weights to one and excludes missing or zero-weight channels", () => {
    const normalized = normalizeLayeredEnsembleWeights(
      { mssa: 0.4, hmm: 0.9, graph: 0.6, iching: 0 },
      ["mssa", "graph", "iching"],
    );

    expect(normalized.weights.mssa).toBeCloseTo(0.4, 12);
    expect(normalized.weights.hmm).toBe(0);
    expect(normalized.weights.graph).toBeCloseTo(0.6, 12);
    expect(normalized.weights.iching).toBe(0);
    expect(normalized.totalWeight).toBeCloseTo(1, 12);
    expect(
      Object.values(normalized.weights).reduce((sum, value) => sum + value, 0),
    ).toBeCloseTo(1, 12);
  });

  it("keeps w_iching equal to zero by default and produces no I-Ching contribution", () => {
    const result = buildLayeredEnsembleScores({
      mssaReconstruction: values,
      graphNodes,
      iching: ichingResult,
      weights,
      ichingEnabled: true,
    });

    expect(result.normalizedWeights.iching).toBe(0);
    expect(result.weightTotal).toBeCloseTo(1, 12);
    expect(result.ranked).toHaveLength(100);
  });

  it("turns the I-Ching channel off independently even when its configured slider value is non-zero", () => {
    const disabled = buildLayeredEnsembleScores({
      mssaReconstruction: values,
      graphNodes,
      iching: ichingResult,
      weights: { ...weights, iching: 0.8 },
      ichingEnabled: false,
    });

    const zeroWeight = buildLayeredEnsembleScores({
      mssaReconstruction: values,
      graphNodes,
      iching: ichingResult,
      weights,
      ichingEnabled: true,
    });

    expect(disabled.normalizedWeights.iching).toBe(0);
    expect(zeroWeight.normalizedWeights.iching).toBe(0);
    expect(disabled.ranked).toEqual(zeroWeight.ranked);
  });

  it("includes I-Ching only after the independent channel is enabled with positive weight", () => {
    const result = buildLayeredEnsembleScores({
      mssaReconstruction: values,
      graphNodes,
      iching: ichingResult,
      weights: { ...weights, iching: 0.5 },
      ichingEnabled: true,
    });

    expect(result.normalizedWeights.iching).toBeGreaterThan(0);
    expect(result.weightTotal).toBeCloseTo(1, 12);
    expect(
      Object.values(result.normalizedWeights).reduce(
        (sum, value) => sum + value,
        0,
      ),
    ).toBeCloseTo(1, 12);
  });

  it("selects two distinct Song thủ symbols from the strongest Graph edge", () => {
    expect(
      selectStrongestGraphPair([
        { source: "07", target: "12", weight: 2, normalizedWeight: 0.2 },
        { source: "01", target: "09", weight: 6, normalizedWeight: 0.6 },
        { source: "02", target: "02", weight: 99, normalizedWeight: 1 },
      ]),
    ).toEqual({
      numbers: ["01", "09"],
      weight: 6,
      normalizedWeight: 0.6,
    });
  });
});
