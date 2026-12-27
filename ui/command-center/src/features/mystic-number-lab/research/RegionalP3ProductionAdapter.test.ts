import { describe, expect, it } from "vitest";
import type { ConsensusBatchResult } from "../ingestion/CrossSourceConsensusGate";
import type { ConsensusTierSeries } from "./ConsensusTierSeries";
import {
  getP3ResearchScopeId,
  validateP3MeasurementAdapterBundle,
} from "./P3MeasurementAdapterContract";
import {
  createRegionalP3ProductionAdapter,
  type RegionalP3HMMParameterSet,
} from "./RegionalP3ProductionAdapter";
import { sha256CanonicalResearchValue } from "./DeterministicResearch";
import { createConsensusResearchDataset } from "./ConsensusResearchDataset";
import type { ResearchPipelineDataset } from "./ResearchPipelineOrchestrator";
import type { RegionalStructuralResearchContext } from "./StructuralResearchContext";
import type { CategoricalHMMParameters } from "./CategoricalHMM";

const hash = "sha256:" + "a".repeat(64);

function consensus(): ConsensusBatchResult {
  const provenance = {
    totalSnapshotsCompared: 2,
    independentOriginsCount: 2,
    agreeingSourceIds: ["source-a", "source-b"],
    agreeingUpstreamOrigins: ["origin-a", "origin-b"],
    consensusHash: hash,
  };
  return {
    validatedDraws: [
      {
        drawId: "draw-1",
        stationId: "station-a",
        drawDate: "2026-11-28",
        status: "validated",
        validatedAt: "2026-11-28T13:00:00.000Z",
        results: { special: ["07"], first: ["00", "12"] },
        provenance,
      },
      {
        drawId: "draw-2",
        stationId: "station-a",
        drawDate: "2026-11-29",
        status: "validated",
        validatedAt: "2026-11-29T13:00:00.000Z",
        results: { special: ["09"], first: ["13", "14"] },
        provenance,
      },
    ],
    quarantinedDraws: [],
    summary: {
      evaluatedDrawCount: 2,
      validatedDrawCount: 2,
      pendingDrawCount: 0,
      disputedDrawCount: 0,
    },
  };
}

async function dataset(): Promise<ResearchPipelineDataset> {
  return createConsensusResearchDataset("regional-dataset-1", consensus());
}

function context(contentHash = hash): RegionalStructuralResearchContext {
  return {
    schemaVersion: 1,
    domain: "regional",
    scope: {
      domain: "regional",
      lotteryTypeId: "lotto-south",
      issuerId: "issuer-a",
      issuanceId: "issuance-a",
      regionId: "south",
      definitionVersion: "2.0.0",
      stationId: "station-a",
      tierIds: ["first", "special"],
    },
    symbolEncoding: {
      domain: "regional",
      kind: "exact-digit-string",
      preservesLeadingZeroes: true,
    },
    observationOrdering: {
      domain: "regional",
      field: "drawDate",
      direction: "ascending",
      tieBreak: "none",
    },
    method: { methodId: "csi-v1", methodVersion: "1.0.0" },
    window: { unit: "eligible-draws", startInclusive: 1, endExclusive: 2 },
    observationUnit: "tier-result",
    researchStage: "descriptive_measurement",
    validationPolicyVersion: "regional-consensus-policy-v1",
    eligibleDrawCount: 2,
    windowObservationCount: 1,
    datasetIdentity: {
      datasetVersion: "consensus-v1",
      lotteryTypeId: "lotto-south",
      issuerId: "issuer-a",
      issuanceId: "issuance-a",
      regionId: "south",
      definitionVersion: "2.0.0",
      stationId: "station-a",
      tierIds: ["first", "special"],
      drawCount: 2,
      resultCount: 6,
      contentHash,
    },
    completeness: {
      suppliedDrawCount: 2,
      eligibleDrawCount: 2,
      calendarDateGaps: [],
      limitations: [],
    },
  };
}

function tierSeries(
  source: ResearchPipelineDataset,
): readonly ConsensusTierSeries[] {
  return [
    {
      datasetId: source.datasetId,
      datasetContentHash: source.contentHash,
      stationId: "station-a",
      tierId: "first",
      observationCount: 4,
      observations: [
        {
          sequenceIndex: 0,
          drawId: "draw-1",
          drawDate: "2026-11-28",
          withinDrawPosition: 0,
          value: "00",
        },
        {
          sequenceIndex: 1,
          drawId: "draw-1",
          drawDate: "2026-11-28",
          withinDrawPosition: 1,
          value: "12",
        },
        {
          sequenceIndex: 2,
          drawId: "draw-2",
          drawDate: "2026-11-29",
          withinDrawPosition: 0,
          value: "13",
        },
        {
          sequenceIndex: 3,
          drawId: "draw-2",
          drawDate: "2026-11-29",
          withinDrawPosition: 1,
          value: "14",
        },
      ],
      values: ["00", "12", "13", "14"],
    },
    {
      datasetId: source.datasetId,
      datasetContentHash: source.contentHash,
      stationId: "station-a",
      tierId: "special",
      observationCount: 2,
      observations: [
        {
          sequenceIndex: 0,
          drawId: "draw-1",
          drawDate: "2026-11-28",
          withinDrawPosition: 0,
          value: "07",
        },
        {
          sequenceIndex: 1,
          drawId: "draw-2",
          drawDate: "2026-11-29",
          withinDrawPosition: 0,
          value: "09",
        },
      ],
      values: ["07", "09"],
    },
  ];
}

function parameters(): CategoricalHMMParameters {
  const emissions = Array.from({ length: 100 }, () => 0.01);
  return {
    initialProbabilities: [0.6, 0.4],
    transitionMatrix: [
      [0.8, 0.2],
      [0.3, 0.7],
    ],
    emissionMatrix: [[...emissions], [...emissions]],
  };
}

async function parameterSet(
  tierId: string,
): Promise<RegionalP3HMMParameterSet> {
  const model = parameters();
  return {
    stationId: "station-a",
    tierId,
    parameterSetId: "approved-" + tierId,
    parameterSetVersion: "1.0.0",
    parameterSetHash: await sha256CanonicalResearchValue(model),
    parameters: model,
  };
}

async function adapter(parameterSets?: readonly RegionalP3HMMParameterSet[]) {
  return createRegionalP3ProductionAdapter({
    adapterId: "regional-p3-production",
    adapterVersion: "1.0.0",
    hmmParameterSets: parameterSets ?? [
      await parameterSet("first"),
      await parameterSet("special"),
    ],
    tirConfiguration: {
      gate: {
        gateId: "p3-not-scored-gate",
        gateVersion: "1.0.0",
        minimumZScore: 2,
      },
      aggregation: { method: "gated-geometric-mean", version: "1.0.0" },
    },
  });
}

describe("RegionalP3ProductionAdapter", () => {
  it("measures each selected tier independently over the exact draw window", async () => {
    const source = await dataset();
    const researchContext = context(source.contentHash);
    const series = tierSeries(source);
    const result = await (
      await adapter()
    ).run({
      dataset: source,
      context: researchContext,
      tierSeries: series,
    });

    expect(result.csi.map((item) => [item.stationId, item.tierId])).toEqual([
      ["station-a", "first"],
      ["station-a", "special"],
    ]);
    expect(
      result.csi.every(
        (item) =>
          item.result.status === "provisional" &&
          item.result.componentVector.symbolicEntropy?.sampleSize ===
            (item.tierId === "first" ? 2 : 1) &&
          item.result.componentVector.graphTopology?.sampleSize === 1,
      ),
    ).toBe(true);
    expect(
      result.hmm.map((item) => [
        item.stationId,
        item.tierId,
        item.inference.observationCount,
      ]),
    ).toEqual([
      ["station-a", "first", 2],
      ["station-a", "special", 1],
    ]);
    expect(
      result.hmm.every(
        (item) => item.parameterSource === "externally-specified",
      ),
    ).toBe(true);
    expect(
      result.cooccurrenceGraph?.map((item) => [
        item.stationId,
        item.tierId,
        item.result.methodId,
      ]),
    ).toEqual([
      ["station-a", "first", "same-draw-undirected-weighted-cooccurrence"],
      ["station-a", "special", "same-draw-undirected-weighted-cooccurrence"],
    ]);
    expect(result.mssa).toEqual([]); // Both fixture sequences are shorter than the MSSA minimum of 8 observations.
    expect(result.tir.status).toBe("not_scored");
    expect(result.tir.gatePassed).toBe(false);
    expect(
      validateP3MeasurementAdapterBundle({
        bundle: result,
        dataset: source,
        context: researchContext,
        tierSeries: series,
      }),
    ).toBe(result);
  });

  it("fails closed when any selected tier lacks an externally supplied HMM parameter set", async () => {
    const onlyOneTier = [await parameterSet("first")];
    const source = await dataset();
    await expect(
      (await adapter(onlyOneTier)).run({
        dataset: source,
        context: context(source.contentHash),
        tierSeries: tierSeries(source),
      }),
    ).rejects.toThrow(/Missing externally specified HMM parameter set/i);
  });

  it("rejects a parameter set whose declared hash does not match its exact matrices", async () => {
    const valid = await parameterSet("first");
    const tampered = { ...valid, parameterSetHash: "sha256:" + "b".repeat(64) };
    const configured = await adapter([tampered, await parameterSet("special")]);
    const source = await dataset();
    await expect(
      configured.run({
        dataset: source,
        context: context(source.contentHash),
        tierSeries: tierSeries(source),
      }),
    ).rejects.toThrow(/hash does not match/i);
  });

  it("rejects a tier sequence whose values were altered after consensus validation", async () => {
    const source = await dataset();
    const altered = tierSeries(source).map((series) =>
      series.tierId === "special"
        ? {
            ...series,
            values: ["07", "99"],
            observations: series.observations.map((item, index) =>
              index === 1 ? { ...item, value: "99" } : item,
            ),
          }
        : series,
    );
    await expect(
      (await adapter()).run({
        dataset: source,
        context: context(source.contentHash),
        tierSeries: altered,
      }),
    ).rejects.toThrow(/exactly match the validated consensus draw records/i);
  });

  it("rejects a context whose station does not match the validated draw sequence", async () => {
    const source = await dataset();
    const baseContext = context(source.contentHash);
    const wrongStation = {
      ...baseContext,
      scope: { ...baseContext.scope, stationId: "station-b" },
    } as RegionalStructuralResearchContext;
    await expect(
      (await adapter()).run({
        dataset: source,
        context: wrongStation,
        tierSeries: tierSeries(source),
      }),
    ).rejects.toThrow(/station draw sequence/i);
  });

  it("binds all P3 artifacts to the context scope and exact window", async () => {
    const source = await dataset();
    const researchContext = context(source.contentHash);
    const result = await (
      await adapter()
    ).run({
      dataset: source,
      context: researchContext,
      tierSeries: tierSeries(source),
    });
    const expectedScope = getP3ResearchScopeId(researchContext);
    expect(
      result.csi.every(
        (item) =>
          item.provenance.scopeId === expectedScope &&
          item.provenance.window.startInclusive === 1 &&
          item.provenance.window.endExclusive === 2,
      ),
    ).toBe(true);
    expect(
      result.hmm.every(
        (item) =>
          item.provenance.scopeId === expectedScope &&
          item.provenance.datasetContentHash === source.contentHash,
      ),
    ).toBe(true);
  });
});
