import { describe, expect, it } from "vitest";
import {
  ResearchPipelineRunCoordinator,
  RunAlreadyInProgressError,
  RunIdempotencyConflictError,
} from "./ResearchPipelineRunCoordinator";
import { InMemoryExperimentRunStore } from "./ExperimentRunStore";
import { hashExperimentSnapshotPayload } from "./ImmutableSnapshotStore";
import { validateExperimentRunRecord } from "./ExperimentRunContracts";
import { InMemoryExperimentSnapshotStore } from "./ImmutableSnapshotStore";
import type { ExperimentSnapshotStore } from "./ImmutableSnapshotStore";
import {
  REQUIRED_PIPELINE_ADAPTER_ROLES,
  createDeterministicPipelineProvenance,
  createDeterministicSeedSpec,
} from "./DeterministicResearch";
import type { ResearchPipelineRunInput } from "./ResearchPipelineRunService";
import type {
  ResearchPipelineAdapters,
  ResearchPipelineDataset,
} from "./ResearchPipelineOrchestrator";
import type { ConsensusBatchResult } from "../ingestion/CrossSourceConsensusGate";
import { buildConsensusTierSeries } from "./ConsensusTierSeries";
import {
  createP3TestBundle,
  TEST_DATASET_HASH,
} from "./ResearchPipelineTestFixtures";
import { getP3ResearchScopeId } from "./P3MeasurementAdapterContract";
import { P4ValidationAdapterRegistry } from "./P4ValidationAdapterRegistry";
import { P3MeasurementAdapterRegistry } from "./P3MeasurementAdapterRegistry";
import { buildP4CanonicalSourceProjection } from "./P4SourceProjection";
import { createP4SourceSequenceExecution } from "./P4SourceSequenceExecution";

const hash = TEST_DATASET_HASH;

function dataset(): ResearchPipelineDataset {
  const consensus: ConsensusBatchResult = {
    validatedDraws: [
      {
        drawId: "draw-1",
        stationId: "station-1",
        drawDate: "2026-11-29",
        status: "validated",
        validatedAt: "2026-11-29T04:00:00.000Z",
        results: { special: ["07"], first: ["00", "12"] },
        provenance: {
          totalSnapshotsCompared: 2,
          independentOriginsCount: 2,
          agreeingSourceIds: ["source-a", "source-b"],
          agreeingUpstreamOrigins: ["origin-a", "origin-b"],
          consensusHash: hash,
        },
      },
    ],
    quarantinedDraws: [],
    summary: {
      evaluatedDrawCount: 1,
      validatedDrawCount: 1,
      pendingDrawCount: 0,
      disputedDrawCount: 0,
    },
  };
  return { datasetId: "dataset-1", contentHash: hash, consensus };
}

function runInput(): ResearchPipelineRunInput {
  return {
    schemaVersion: 1,
    runId: "run-p5-6-001",
    experimentId: "experiment-p5-6",
    status: "queued",
    createdAt: "2026-11-29T03:00:00.000Z",
    dataset: {
      datasetVersion: "dataset-v1",
      lotteryTypeId: "lotto",
      regionId: "north",
      definitionVersion: "1",
      drawCount: 20,
      contentHash: hash,
    },
    codeVersion: { gitSha: "a".repeat(40), applicationVersion: "1.0.0" },
    runtime: {
      runtimeName: "node",
      runtimeVersion: "24.18.0",
      dependencyLockHash: "sha256:" + "c".repeat(64),
    },
    configuration: {
      window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 20 },
      methods: [{ methodId: "csi-v1", methodVersion: "1.0.0" }],
      nullModels: [
        {
          modelId: "block-permutation",
          modelVersion: "1.0.0",
          seed: 1729,
          parameters: { blockLength: 3 },
        },
      ],
      hypothesis: { hypothesisId: "hypothesis-1", hypothesisVersion: "1.0.0" },
    },
  };
}

function regionalTestContext(): import("./ResearchPipelineOrchestrator").ResearchPipelineContext {
  return {
    schemaVersion: 1,
    domain: "regional",
    scope: {
      domain: "regional",
      lotteryTypeId: "lotto",
      issuerId: "issuer-1",
      issuanceId: "issuance-1",
      regionId: "north",
      definitionVersion: "1",
      stationId: "station-1",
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
    method: { methodId: "p4-test", methodVersion: "1.0.0" },
    window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 1 },
    observationUnit: "eligible-draw",
    researchStage: "descriptive_measurement",
    validationPolicyVersion: "p4-test-policy-v1",
    eligibleDrawCount: 1,
    windowObservationCount: 1,
    datasetIdentity: {
      datasetVersion: "dataset-v1",
      lotteryTypeId: "lotto",
      issuerId: "issuer-1",
      issuanceId: "issuance-1",
      regionId: "north",
      definitionVersion: "1",
      stationId: "station-1",
      tierIds: ["first", "special"],
      resultCount: 3,
      drawCount: 1,
      contentHash: hash,
    },
    completeness: {
      suppliedDrawCount: 1,
      eligibleDrawCount: 1,
      calendarDateGaps: [],
      limitations: [],
    },
  } as unknown as import("./ResearchPipelineOrchestrator").ResearchPipelineContext;
}

function validationEvidence(
  passed: boolean,
  researchContext: import("./ResearchPipelineOrchestrator").ResearchPipelineContext,
  artifact: unknown,
) {
  return {
    passed,
    artifact,
    provenance: {
      datasetContentHash: researchContext.datasetIdentity.contentHash,
      scopeId: getP3ResearchScopeId(researchContext),
      window: researchContext.window,
    },
  };
}

async function registeredP4Evidence(
  stage:
    | "p4_null_validation"
    | "p4_walk_forward_validation"
    | "p4_conformal_validation",
  sourceDataset: ResearchPipelineDataset,
  researchContext: import("./ResearchPipelineOrchestrator").ResearchPipelineContext,
  result: unknown,
  sourceProjectionOverride?: ReturnType<
    typeof buildP4CanonicalSourceProjection
  >,
  executionFactory?: (
    selection: import("./P4SourceSequenceExecution").P4SourceSequenceSelection,
  ) => Promise<import("./P4SourceSequenceExecution").P4SourceSequenceExecution>,
) {
  const sourceProjection =
    sourceProjectionOverride ??
    buildP4CanonicalSourceProjection(sourceDataset, researchContext);
  const sourceProjectionHash =
    await hashExperimentSnapshotPayload(sourceProjection);
  const selectedSequence = sourceProjection.sequences[0];
  const selection = {
    stationId: selectedSequence.stationId,
    tierId: selectedSequence.tierId,
    withinDrawPosition: selectedSequence.withinDrawPosition,
  };
  const execution = executionFactory
    ? await executionFactory(selection)
    : await createP4SourceSequenceExecution({
        stage,
        projection: sourceProjection,
        selection,
      });
  const observations = execution.observations;
  const input = {
    datasetContentHash: researchContext.datasetIdentity.contentHash,
    contextHash: await hashExperimentSnapshotPayload(researchContext),
    sourceProjection,
    sourceProjectionHash,
    sourceSequenceSelection: selection,
    sourceProjectionConsumption: execution.sourceProjectionConsumption,
    observations,
  };
  return {
    passed: true,
    artifact: {
      schemaVersion: 1,
      stage,
      preregistration: {
        id: "protocol-" + stage,
        version: "1.0.0",
        configurationHash: "sha256:" + "a".repeat(64),
        datasetContentHash: researchContext.datasetIdentity.contentHash,
        contextHash: await hashExperimentSnapshotPayload(researchContext),
        sourceSequenceSelection: {
          stationId: selectedSequence.stationId,
          tierId: selectedSequence.tierId,
          withinDrawPosition: selectedSequence.withinDrawPosition,
        },
      },
      input,
      inputHash: await hashExperimentSnapshotPayload(input),
      resultHash: await hashExperimentSnapshotPayload(result),
      result,
    },
    provenance: {
      datasetContentHash: researchContext.datasetIdentity.contentHash,
      scopeId: getP3ResearchScopeId(researchContext),
      window: researchContext.window,
    },
  };
}

function adapters(
  options: {
    failWalkForward?: boolean;
    waitForRelease?: Promise<void>;
    p3Score?: number;
    p3WaitForRelease?: Promise<void>;
    onP3Started?: () => void;
  } = {},
): ResearchPipelineAdapters {
  return {
    buildContext: async () => regionalTestContext(),
    runP3Measurements: async ({
      dataset: source,
      context: researchContext,
      tierSeries,
    }) => {
      options.onP3Started?.();
      if (options.p3WaitForRelease) await options.p3WaitForRelease;
      return createP3TestBundle(
        source,
        researchContext,
        tierSeries,
        options.p3Score ?? 0.4,
      );
    },
    runNullValidation: async (_source, researchContext) =>
      validationEvidence(true, researchContext, { pValue: 0.12 }),
    runWalkForwardValidation: async (_source, researchContext) => {
      if (options.waitForRelease) await options.waitForRelease;
      if (options.failWalkForward)
        throw new Error("walk-forward adapter failed");
      return validationEvidence(true, researchContext, { folds: 4 });
    },
    runConformalValidation: async (_source, researchContext) =>
      validationEvidence(true, researchContext, { coverage: 0.91 }),
  };
}

function makeCoordinator(
  runStore = new InMemoryExperimentRunStore(),
  snapshotStore = new InMemoryExperimentSnapshotStore(),
  p4ValidationRegistry?: P4ValidationAdapterRegistry,
  p3MeasurementRegistry?: P3MeasurementAdapterRegistry,
) {
  let tick = 0;
  let token = 0;
  const coordinator = new ResearchPipelineRunCoordinator(
    runStore,
    snapshotStore,
    {
      now: () =>
        new Date(Date.parse("2026-11-29T03:00:01.000Z") + tick++ * 1000),
      leaseMilliseconds: 60_000,
      createLeaseToken: () => `lease-${++token}`,
      p4ValidationRegistry,
      p3MeasurementRegistry,
    },
  );
  return { coordinator, runStore, snapshotStore };
}

async function createP4PipelineManifest(registry: P4ValidationAdapterRegistry) {
  const registeredById = new Map(
    registry.list().map((entry) => [entry.adapterId, entry] as const),
  );
  const adapters = REQUIRED_PIPELINE_ADAPTER_ROLES.map((adapterId) => {
    const registered = registeredById.get(adapterId);
    return {
      adapterId,
      adapterVersion: registered?.adapterVersion ?? "1.0.0",
      implementationHash: registered?.implementationHash ?? hash,
      sourceRevision: registered?.sourceRevision ?? "git:pipeline-fixture",
    };
  });
  return {
    adapters,
    adapterManifestHash: await hashExperimentSnapshotPayload(adapters),
  };
}

describe("ResearchPipelineRunCoordinator", () => {
  it("dispatches all P4 stages through the executable handlers bound to the registry manifest", async () => {
    const actual = adapters();
    const calls: string[] = [];
    const registry = new P4ValidationAdapterRegistry();
    const implementationHash = "sha256:" + "d".repeat(64);
    const descriptors = [
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation" as const,
      },
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation" as const,
      },
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation" as const,
      },
    ];
    for (const descriptor of descriptors) {
      registry.register({
        ...descriptor,
        implementationHash,
        sourceRevision: "git:p4-verified",
      });
    }
    registry.registerExecutor(
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation",
      },
      async (
        source,
        researchContext,
        _measurements,
        sourceProjection,
        createSourceSequenceExecution,
      ) => {
        if (!sourceProjection || !createSourceSequenceExecution)
          throw new Error(
            "canonical source execution contract was not passed to null executor",
          );
        calls.push("null");
        return registeredP4Evidence(
          "p4_null_validation",
          source,
          researchContext,
          {
            statisticId: "declared-statistic",
            pValue: 0.12,
          },
          sourceProjection,
          createSourceSequenceExecution,
        );
      },
    );
    registry.registerExecutor(
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation",
      },
      async (
        source,
        researchContext,
        _measurements,
        _nullEvidence,
        sourceProjection,
        createSourceSequenceExecution,
      ) => {
        if (!sourceProjection || !createSourceSequenceExecution)
          throw new Error(
            "canonical source execution contract was not passed to walk-forward executor",
          );
        calls.push("walk-forward");
        return registeredP4Evidence(
          "p4_walk_forward_validation",
          source,
          researchContext,
          {
            foldCount: 4,
            aggregateScore: 0.25,
          },
          sourceProjection,
          createSourceSequenceExecution,
        );
      },
    );
    registry.registerExecutor(
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation",
      },
      async (
        source,
        researchContext,
        _measurements,
        _nullEvidence,
        _walkForwardEvidence,
        sourceProjection,
        createSourceSequenceExecution,
      ) => {
        if (!sourceProjection || !createSourceSequenceExecution)
          throw new Error(
            "canonical source execution contract was not passed to conformal executor",
          );
        calls.push("conformal");
        return registeredP4Evidence(
          "p4_conformal_validation",
          source,
          researchContext,
          {
            empiricalCoverage: 0.91,
          },
          sourceProjection,
          createSourceSequenceExecution,
        );
      },
    );
    const { coordinator, snapshotStore } = makeCoordinator(
      new InMemoryExperimentRunStore(),
      new InMemoryExperimentSnapshotStore(),
      registry,
    );
    const base = runInput();
    const pipelineManifest = await createP4PipelineManifest(registry);
    const input = {
      ...base,
      configuration: {
        ...base.configuration,
        methods: [
          { methodId: "csi-v1", methodVersion: "1.0.0" },
          { methodId: "walk-forward-v1", methodVersion: "1.0.0" },
          { methodId: "conformal-v1", methodVersion: "1.0.0" },
        ],
        adapterManifestHash: pipelineManifest.adapterManifestHash,
        adapters: pipelineManifest.adapters,
      },
    };
    const untrustedCallerAdapters: ResearchPipelineAdapters = {
      ...actual,
      runNullValidation: async () => {
        throw new Error("unbound null callback was invoked");
      },
      runWalkForwardValidation: async () => {
        throw new Error("unbound walk-forward callback was invoked");
      },
      runConformalValidation: async () => {
        throw new Error("unbound conformal callback was invoked");
      },
    };
    const result = await coordinator.execute(
      input,
      dataset(),
      untrustedCallerAdapters,
    );
    expect(result.run.status).toBe("completed");
    expect(calls).toEqual(["null", "walk-forward", "conformal"]);
    expect(
      result.snapshots.map(
        (snapshot) => (snapshot.payload as { stage: string }).stage,
      ),
    ).toEqual([
      "p3_measurement",
      "null_validation",
      "walk_forward_validation",
      "conformal_validation",
    ]);
    expect(await snapshotStore.listByRun(result.run.runId)).toHaveLength(4);
  });

  it("replaces the caller P3 callback with the source-bound registry executor", async () => {
    const registry = new P3MeasurementAdapterRegistry();
    const implementationHash = hash;

    registry.registerRegionalProductionAdapter(
      {
        adapterId: "runP3Measurements",
        adapterVersion: "1.0.0",
        stage: "p3_measurement",
        implementationHash,
        sourceRevision: "git:p3-verified",
      },
      {
        adapterId: "runP3Measurements",
        adapterVersion: "1.0.0",
        hmmParameterSets: [],
        tirConfiguration: {
          gate: {
            gateId: "p3-tir-not-scored",
            gateVersion: "1.0.0",
            minimumZScore: 2,
          },
          aggregation: { method: "gated-geometric-mean", version: "1.0.0" },
        },
      },
    );

    const pipelineAdapters = REQUIRED_PIPELINE_ADAPTER_ROLES.map(
      (adapterId) => ({
        adapterId,
        adapterVersion: "1.0.0",
        implementationHash,
        sourceRevision:
          adapterId === "runP3Measurements"
            ? "git:p3-verified"
            : "git:pipeline",
      }),
    );

    const deterministicProvenance = await createDeterministicPipelineProvenance(
      {
        pipelineVersion: "p5.8.3",
        datasetConsensusHash: hash,
        adapters: REQUIRED_PIPELINE_ADAPTER_ROLES.map((roleId) => ({
          adapterId: roleId,
          roleId,
          algorithmId: roleId + ".algorithm",
          algorithmVersion: "1.0.0",
          implementationHash,
          datasetConsensusHash: hash,
          configHash: hash,
          seedSpec: createDeterministicSeedSpec({
            rootSeed: "coordinator-p3-binding",
            roleStreamKey: "role:" + roleId,
          }),
        })),
      },
    );

    const base = runInput();
    const input = {
      ...base,
      configuration: {
        ...base.configuration,
        pipelineVersion: "p5.8.3",
        adapters: pipelineAdapters,
        adapterManifestHash:
          await hashExperimentSnapshotPayload(pipelineAdapters),
        deterministicProvenance,
      },
    };

    const { coordinator } = makeCoordinator(
      new InMemoryExperimentRunStore(),
      new InMemoryExperimentSnapshotStore(),
      undefined,
      registry,
    );

    let callerCallbackInvoked = false;
    const supplied = adapters();

    const result = await coordinator.execute(input, dataset(), {
      ...supplied,
      runP3Measurements: async () => {
        callerCallbackInvoked = true;
        throw new Error("untrusted caller P3 callback was invoked");
      },
    });

    expect(callerCallbackInvoked).toBe(false);
    expect(result.run.status).toBe("failed");
    expect(result.error).toMatch(
      /Regional P3 dataset hash does not match the complete consensus batch/i,
    );
  });

  it("fails the run when a registered P4 executor returns an artifact for another stage", async () => {
    const registry = new P4ValidationAdapterRegistry();
    const implementationHash = "sha256:" + "f".repeat(64);
    const descriptors = [
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation" as const,
      },
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation" as const,
      },
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation" as const,
      },
    ];
    for (const descriptor of descriptors) {
      registry.register({
        ...descriptor,
        implementationHash,
        sourceRevision: "git:stage-check",
      });
    }
    registry.registerExecutor(
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation",
      },
      async (source, researchContext) =>
        registeredP4Evidence("p4_null_validation", source, researchContext, {
          pValue: 0.1,
        }),
    );
    registry.registerExecutor(
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation",
      },
      async (source, researchContext) =>
        registeredP4Evidence("p4_null_validation", source, researchContext, {
          wrongStage: true,
        }),
    );
    registry.registerExecutor(
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation",
      },
      async (source, researchContext) =>
        registeredP4Evidence(
          "p4_conformal_validation",
          source,
          researchContext,
          { coverage: 0.9 },
        ),
    );
    const runStore = new InMemoryExperimentRunStore();
    const snapshotStore = new InMemoryExperimentSnapshotStore();
    const { coordinator } = makeCoordinator(runStore, snapshotStore, registry);
    const base = { ...runInput(), runId: "run-p4-stage-mismatch" };
    const pipelineManifest = await createP4PipelineManifest(registry);
    const input = {
      ...base,
      configuration: {
        ...base.configuration,
        adapterManifestHash: pipelineManifest.adapterManifestHash,
        adapters: pipelineManifest.adapters,
      },
    };
    const result = await coordinator.execute(input, dataset(), adapters());
    expect(result.run.status).toBe("failed");
    expect(result.error).toMatch(/stage-matched P4 validation artifact/i);
    expect(result.snapshots).toHaveLength(2);
    expect(await snapshotStore.listByRun(input.runId)).toHaveLength(2);
    expect((await runStore.get(input.runId))?.artifacts).toHaveLength(2);
  });

  it("rejects a P4 artifact whose input payload does not match its declared inputHash", async () => {
    const registry = new P4ValidationAdapterRegistry();
    const descriptors = [
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation" as const,
      },
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation" as const,
      },
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation" as const,
      },
    ];
    for (const descriptor of descriptors) {
      registry.register({
        ...descriptor,
        implementationHash: "sha256:" + "8".repeat(64),
        sourceRevision: "git:input-binding",
      });
    }
    registry.registerExecutor(
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation",
      },
      async (source, researchContext) => {
        const valid = await registeredP4Evidence(
          "p4_null_validation",
          source,
          researchContext,
          { pValue: 0.2 },
        );
        return {
          ...valid,
          artifact: {
            ...valid.artifact,
            input: {
              ...(valid.artifact as { input: Record<string, unknown> }).input,
              observations: ["tampered"],
            },
          },
        };
      },
    );
    registry.registerExecutor(
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation",
      },
      async (source, researchContext) =>
        registeredP4Evidence(
          "p4_walk_forward_validation",
          source,
          researchContext,
          { score: 0.3 },
        ),
    );
    registry.registerExecutor(
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation",
      },
      async (source, researchContext) =>
        registeredP4Evidence(
          "p4_conformal_validation",
          source,
          researchContext,
          { coverage: 0.9 },
        ),
    );

    const base = runInput();
    const pipelineManifest = await createP4PipelineManifest(registry);
    const input = {
      ...base,
      configuration: {
        ...base.configuration,
        methods: [
          { methodId: "csi-v1", methodVersion: "1.0.0" },
          { methodId: "walk-forward-v1", methodVersion: "1.0.0" },
          { methodId: "conformal-v1", methodVersion: "1.0.0" },
        ],
        adapterManifestHash: pipelineManifest.adapterManifestHash,
        adapters: pipelineManifest.adapters,
      },
    };
    const { coordinator, snapshotStore } = makeCoordinator(
      new InMemoryExperimentRunStore(),
      new InMemoryExperimentSnapshotStore(),
      registry,
    );
    const result = await coordinator.execute(input, dataset(), adapters());
    expect(result.run.status).toBe("failed");
    expect(result.error).toMatch(/inputHash.*input dataset\/context identity/i);
    expect(result.snapshots).toHaveLength(1);
    expect(await snapshotStore.listByRun(input.runId)).toHaveLength(1);
  });

  it("rejects P4 observations that do not match the selected source sequence", async () => {
    const registry = new P4ValidationAdapterRegistry();
    const descriptors = [
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation" as const,
      },
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation" as const,
      },
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation" as const,
      },
    ];
    for (const descriptor of descriptors) {
      registry.register({
        ...descriptor,
        implementationHash: "sha256:" + "8".repeat(64),
        sourceRevision: "git:p4-source-consumption",
      });
    }
    registry.registerExecutor(
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation",
      },
      async (source, researchContext) => {
        const valid = await registeredP4Evidence(
          "p4_null_validation",
          source,
          researchContext,
          { pValue: 0.2 },
        );
        const originalInput = (
          valid.artifact as { input: Record<string, unknown> }
        ).input;
        const alteredObservations = [
          ...(originalInput.observations as string[]),
          "99",
        ];
        const originalConsumption =
          originalInput.sourceProjectionConsumption as Record<string, unknown>;
        const alteredInput = {
          ...originalInput,
          observations: alteredObservations,
          sourceProjectionConsumption: {
            ...originalConsumption,
            sourceObservationHash:
              await hashExperimentSnapshotPayload(alteredObservations),
          },
        };
        return {
          ...valid,
          artifact: {
            ...valid.artifact,
            input: alteredInput,
            inputHash: await hashExperimentSnapshotPayload(alteredInput),
          },
        };
      },
    );
    registry.registerExecutor(
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation",
      },
      async (source, researchContext) =>
        registeredP4Evidence(
          "p4_walk_forward_validation",
          source,
          researchContext,
          { score: 0.3 },
        ),
    );
    registry.registerExecutor(
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation",
      },
      async (source, researchContext) =>
        registeredP4Evidence(
          "p4_conformal_validation",
          source,
          researchContext,
          { coverage: 0.9 },
        ),
    );

    const base = runInput();
    const pipelineManifest = await createP4PipelineManifest(registry);
    const input = {
      ...base,
      configuration: {
        ...base.configuration,
        methods: [
          { methodId: "csi-v1", methodVersion: "1.0.0" },
          { methodId: "walk-forward-v1", methodVersion: "1.0.0" },
          { methodId: "conformal-v1", methodVersion: "1.0.0" },
        ],
        adapterManifestHash: pipelineManifest.adapterManifestHash,
        adapters: pipelineManifest.adapters,
      },
    };
    const { coordinator } = makeCoordinator(
      new InMemoryExperimentRunStore(),
      new InMemoryExperimentSnapshotStore(),
      registry,
    );
    const result = await coordinator.execute(input, dataset(), adapters());
    expect(result.run.status).toBe("failed");
    expect(result.error).toMatch(
      /canonical source-sequence execution receipt/i,
    );
    expect(result.snapshots).toHaveLength(1);
  });

  it("rejects a self-consistent but source-mismatched P4 projection", async () => {
    const registry = new P4ValidationAdapterRegistry();
    const descriptors = [
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation" as const,
      },
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation" as const,
      },
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation" as const,
      },
    ];
    for (const descriptor of descriptors) {
      registry.register({
        ...descriptor,
        implementationHash: "sha256:" + "7".repeat(64),
        sourceRevision: "git:source-projection-binding",
      });
    }
    registry.registerExecutor(
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation",
      },
      async (source, researchContext) => {
        const valid = await registeredP4Evidence(
          "p4_null_validation",
          source,
          researchContext,
          { pValue: 0.2 },
        );
        const originalInput = (
          valid.artifact as { input: Record<string, unknown> }
        ).input;
        const originalProjection = originalInput.sourceProjection as {
          sequences: readonly { observations: readonly { value: string }[] }[];
        };
        const alteredProjection = {
          ...originalProjection,
          sequences: originalProjection.sequences.map((sequence, index) =>
            index === 0
              ? {
                  ...sequence,
                  observations: sequence.observations.map(
                    (observation, observationIndex) =>
                      observationIndex === 0
                        ? { ...observation, value: "99" }
                        : observation,
                  ),
                }
              : sequence,
          ),
        };
        const alteredProjectionHash =
          await hashExperimentSnapshotPayload(alteredProjection);
        const alteredInput = {
          ...originalInput,
          sourceProjection: alteredProjection,
          sourceProjectionHash: alteredProjectionHash,
        };
        return {
          ...valid,
          artifact: {
            ...valid.artifact,
            input: alteredInput,
            inputHash: await hashExperimentSnapshotPayload(alteredInput),
          },
        };
      },
    );
    registry.registerExecutor(
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation",
      },
      async (source, researchContext) =>
        registeredP4Evidence(
          "p4_walk_forward_validation",
          source,
          researchContext,
          { score: 0.3 },
        ),
    );
    registry.registerExecutor(
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation",
      },
      async (source, researchContext) =>
        registeredP4Evidence(
          "p4_conformal_validation",
          source,
          researchContext,
          { coverage: 0.9 },
        ),
    );

    const base = runInput();
    const pipelineManifest = await createP4PipelineManifest(registry);
    const input = {
      ...base,
      configuration: {
        ...base.configuration,
        methods: [
          { methodId: "csi-v1", methodVersion: "1.0.0" },
          { methodId: "walk-forward-v1", methodVersion: "1.0.0" },
          { methodId: "conformal-v1", methodVersion: "1.0.0" },
        ],
        adapterManifestHash: pipelineManifest.adapterManifestHash,
        adapters: pipelineManifest.adapters,
      },
    };
    const { coordinator } = makeCoordinator(
      new InMemoryExperimentRunStore(),
      new InMemoryExperimentSnapshotStore(),
      registry,
    );
    const result = await coordinator.execute(input, dataset(), adapters());
    expect(result.run.status).toBe("failed");
    expect(result.error).toMatch(/canonical tier-position source projection/i);
    expect(result.snapshots).toHaveLength(1);
  });

  it("rejects a valid-looking P4 context hash that does not identify the active research context", async () => {
    const registry = new P4ValidationAdapterRegistry();
    const implementationHash = "sha256:" + "9".repeat(64);
    const descriptors = [
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation" as const,
      },
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation" as const,
      },
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation" as const,
      },
    ];
    for (const descriptor of descriptors) {
      registry.register({
        ...descriptor,
        implementationHash,
        sourceRevision: "git:context-binding",
      });
    }
    registry.registerExecutor(
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation",
      },
      async (source, researchContext) => {
        const valid = await registeredP4Evidence(
          "p4_null_validation",
          source,
          researchContext,
          { pValue: 0.2 },
        );
        return {
          ...valid,
          artifact: {
            ...valid.artifact,
            preregistration: {
              ...valid.artifact.preregistration,
              contextHash: "sha256:" + "b".repeat(64),
            },
          },
        };
      },
    );
    registry.registerExecutor(
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation",
      },
      async (source, researchContext) =>
        registeredP4Evidence(
          "p4_walk_forward_validation",
          source,
          researchContext,
          { score: 0.3 },
        ),
    );
    registry.registerExecutor(
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation",
      },
      async (source, researchContext) =>
        registeredP4Evidence(
          "p4_conformal_validation",
          source,
          researchContext,
          { coverage: 0.9 },
        ),
    );

    const runStore = new InMemoryExperimentRunStore();
    const snapshotStore = new InMemoryExperimentSnapshotStore();
    const { coordinator } = makeCoordinator(runStore, snapshotStore, registry);
    const base = runInput();
    const pipelineManifest = await createP4PipelineManifest(registry);
    const input = {
      ...base,
      configuration: {
        ...base.configuration,
        adapterManifestHash: pipelineManifest.adapterManifestHash,
        adapters: pipelineManifest.adapters,
      },
    };
    const result = await coordinator.execute(input, dataset(), adapters());
    expect(result.run.status).toBe("failed");
    expect(result.error).toMatch(/stage-matched P4 validation artifact/i);
    expect(result.snapshots.map((snapshot) => snapshot.snapshotId)).toEqual([
      input.runId + ":p3-measurement",
    ]);
    expect(await snapshotStore.listByRun(input.runId)).toHaveLength(1);
    expect((await runStore.get(input.runId))?.artifacts).toHaveLength(1);
  });

  it("rejects a metadata-only P4 registry before claiming a run", async () => {
    const registry = new P4ValidationAdapterRegistry();
    const implementationHash = "sha256:" + "e".repeat(64);
    const descriptors = [
      {
        adapterId: "runNullValidation",
        adapterVersion: "1.0.0",
        stage: "p4_null_validation" as const,
      },
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation" as const,
      },
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1.0.0",
        stage: "p4_conformal_validation" as const,
      },
    ];
    for (const descriptor of descriptors) {
      registry.register({
        ...descriptor,
        implementationHash,
        sourceRevision: "git:metadata-only",
      });
    }
    const { coordinator, runStore } = makeCoordinator(
      new InMemoryExperimentRunStore(),
      new InMemoryExperimentSnapshotStore(),
      registry,
    );
    const base = runInput();
    const pipelineManifest = await createP4PipelineManifest(registry);
    const input = {
      ...base,
      configuration: {
        ...base.configuration,
        adapterManifestHash: pipelineManifest.adapterManifestHash,
        adapters: pipelineManifest.adapters,
      },
    };
    await expect(
      coordinator.execute(input, dataset(), adapters()),
    ).rejects.toThrow(/no executable handler/i);
    expect(await runStore.get(input.runId)).toBeUndefined();
  });

  it("returns the persisted terminal result on an identical replay without rerunning adapters", async () => {
    const { coordinator, snapshotStore } = makeCoordinator();
    const first = await coordinator.execute(runInput(), dataset(), adapters());
    const replay = await coordinator.execute(
      runInput(),
      dataset(),
      adapters({
        failWalkForward: true,
      }),
    );

    expect(first.run.status).toBe("completed");
    expect(replay.run).toEqual(first.run);
    expect(replay.pipeline).toBeNull();
    expect(replay.snapshots).toHaveLength(4);
    expect(await snapshotStore.listByRun(first.run.runId)).toHaveLength(4);
  });

  it("rejects reuse of a runId for a different canonical request", async () => {
    const { coordinator } = makeCoordinator();
    await coordinator.execute(runInput(), dataset(), adapters());
    const changed = {
      ...runInput(),
      configuration: {
        ...runInput().configuration,
        hypothesis: {
          hypothesisId: "different-hypothesis",
          hypothesisVersion: "1.0.0",
        },
      },
    };

    await expect(
      coordinator.execute(changed, dataset(), adapters()),
    ).rejects.toBeInstanceOf(RunIdempotencyConflictError);
  });

  it("binds adapter implementation provenance and pipeline version into run idempotency", async () => {
    const { coordinator } = makeCoordinator();
    const adapterManifest = [
      "buildContext",
      "runP3Measurements",
      "runNullValidation",
      "runWalkForwardValidation",
      "runConformalValidation",
    ].map((adapterId) => ({
      adapterId,
      adapterVersion: "1.0.0",
      implementationHash: "sha256:" + "d".repeat(64),
      sourceRevision: "git:revision-a",
    }));
    const initialManifestHash =
      await hashExperimentSnapshotPayload(adapterManifest);
    const initial = {
      ...runInput(),
      configuration: {
        ...runInput().configuration,
        pipelineVersion: "p5.8.2",
        adapters: adapterManifest,
        adapterManifestHash: initialManifestHash,
      },
    };
    await coordinator.execute(initial, dataset(), adapters());

    const changedManifest = adapterManifest.map((adapter) =>
      adapter.adapterId === "runP3Measurements"
        ? {
            ...adapter,
            adapterVersion: "2.0.0",
            sourceRevision: "git:revision-b",
          }
        : adapter,
    );
    const changedManifestHash =
      await hashExperimentSnapshotPayload(changedManifest);
    const changed = {
      ...initial,
      configuration: {
        ...initial.configuration,
        pipelineVersion: "p5.8.3",
        adapters: changedManifest,
        adapterManifestHash: changedManifestHash,
      },
    };
    await expect(
      coordinator.execute(changed, dataset(), adapters()),
    ).rejects.toBeInstanceOf(RunIdempotencyConflictError);
  });

  it("keeps failed attempts terminal and retries with a new runId", async () => {
    const { coordinator, snapshotStore } = makeCoordinator();
    const first = await coordinator.execute(
      runInput(),
      dataset(),
      adapters({ failWalkForward: true }),
    );
    expect(first.run.status).toBe("failed");
    expect(first.snapshots).toHaveLength(2);

    const retryInput = { ...runInput(), runId: "run-p5-6-001-retry-2" };
    const retried = await coordinator.execute(
      retryInput,
      dataset(),
      adapters(),
    );
    expect(retried.run.status).toBe("completed");
    expect(retried.run.runId).not.toBe(first.run.runId);
    expect(retried.snapshots).toHaveLength(4);
    expect(await snapshotStore.listByRun(first.run.runId)).toHaveLength(2);
    expect(await snapshotStore.listByRun(retried.run.runId)).toHaveLength(4);
  });

  it("resumes an expired running lease and reuses a stage snapshot committed before interruption", async () => {
    const runStore = new InMemoryExperimentRunStore();
    const snapshotStore = new InMemoryExperimentSnapshotStore();
    const input = runInput();
    const queued = validateExperimentRunRecord({
      ...input,
      status: "queued",
      artifacts: [],
    });
    const running = validateExperimentRunRecord({
      ...queued,
      status: "running",
      startedAt: "2026-11-29T03:00:00.000Z",
    });
    const requestHash = await hashExperimentSnapshotPayload(queued);
    await runStore.claim({
      run: running,
      requestHash,
      now: "2026-11-29T03:00:00.000Z",
      leaseMilliseconds: 1_000,
      token: "worker-before-crash",
    });
    const recoveryDataset = dataset();
    const recoveryContext = regionalTestContext();
    const recoveryTierSeries = buildConsensusTierSeries(recoveryDataset);
    const p3Payload = {
      stage: "p3_measurement",
      datasetId: recoveryDataset.datasetId,
      datasetContentHash: hash,
      measurements: createP3TestBundle(
        recoveryDataset,
        recoveryContext,
        recoveryTierSeries,
      ),
    };
    const committedP3Snapshot = {
      snapshotId: `${input.runId}:p3-measurement`,
      runId: input.runId,
      createdAt: "2026-11-29T03:00:01.000Z",
      contentHash: await hashExperimentSnapshotPayload(p3Payload),
      payload: p3Payload,
    };
    await snapshotStore.append(committedP3Snapshot);
    let token = 0;
    const resumedCoordinator = new ResearchPipelineRunCoordinator(
      runStore,
      snapshotStore,
      {
        now: () => new Date("2026-11-29T03:00:03.000Z"),
        leaseMilliseconds: 60_000,
        createLeaseToken: () => `recovery-worker-${++token}`,
      },
    );

    const recovered = await resumedCoordinator.execute(
      input,
      dataset(),
      adapters(),
    );
    expect(recovered.run.status).toBe("completed");
    expect(recovered.run.startedAt).toBe(running.startedAt);
    expect(recovered.snapshots).toHaveLength(4);
    expect(await snapshotStore.listByRun(input.runId)).toHaveLength(4);
    const resumedP3Snapshot = await snapshotStore.get(
      committedP3Snapshot.snapshotId,
    );
    expect(resumedP3Snapshot).toEqual(committedP3Snapshot);
    expect(recovered.snapshots[0]?.contentHash).toBe(
      committedP3Snapshot.contentHash,
    );
    expect(recovered.run.artifacts[0]?.contentHash).toBe(
      committedP3Snapshot.contentHash,
    );
  });

  it("fails closed when a resumed worker recomputes a different committed stage payload", async () => {
    const runStore = new InMemoryExperimentRunStore();
    const snapshotStore = new InMemoryExperimentSnapshotStore();
    const input = runInput();
    const queued = validateExperimentRunRecord({
      ...input,
      status: "queued",
      artifacts: [],
    });
    const running = validateExperimentRunRecord({
      ...queued,
      status: "running",
      startedAt: "2026-11-29T03:00:00.000Z",
    });
    await runStore.claim({
      run: running,
      requestHash: await hashExperimentSnapshotPayload(queued),
      now: "2026-11-29T03:00:00.000Z",
      leaseMilliseconds: 1_000,
      token: "worker-before-crash",
    });
    const committedDataset = dataset();
    const committedContext = regionalTestContext();
    const committedTierSeries = buildConsensusTierSeries(committedDataset);
    const committedPayload = {
      stage: "p3_measurement",
      datasetId: committedDataset.datasetId,
      datasetContentHash: hash,
      measurements: createP3TestBundle(
        committedDataset,
        committedContext,
        committedTierSeries,
      ),
    };
    const committedSnapshot = {
      snapshotId: `${input.runId}:p3-measurement`,
      runId: input.runId,
      createdAt: "2026-11-29T03:00:01.000Z",
      contentHash: await hashExperimentSnapshotPayload(committedPayload),
      payload: committedPayload,
    };
    await snapshotStore.append(committedSnapshot);
    const coordinator = new ResearchPipelineRunCoordinator(
      runStore,
      snapshotStore,
      {
        now: () => new Date("2026-11-29T03:00:03.000Z"),
        leaseMilliseconds: 60_000,
        createLeaseToken: () => "replacement-worker",
      },
    );

    const recovered = await coordinator.execute(
      input,
      dataset(),
      adapters({ p3Score: 0.41 }),
    );

    expect(recovered.run.status).toBe("failed");
    expect(recovered.error).toMatch(/immutable|different|snapshot/i);
    expect(recovered.snapshots).toHaveLength(0);
    expect(await snapshotStore.get(committedSnapshot.snapshotId)).toEqual(
      committedSnapshot,
    );
    expect(await snapshotStore.listByRun(input.runId)).toHaveLength(1);
  });

  it("fails closed when a terminal run references a missing artifact snapshot", async () => {
    const runStore = new InMemoryExperimentRunStore();
    const backingSnapshots = new InMemoryExperimentSnapshotStore();
    let hideSnapshots = false;
    const snapshotStore: ExperimentSnapshotStore = {
      append: (snapshot) => backingSnapshots.append(snapshot),
      get: (snapshotId) => backingSnapshots.get(snapshotId),
      listByRun: async (runId) =>
        hideSnapshots ? [] : backingSnapshots.listByRun(runId),
    };
    const coordinator = new ResearchPipelineRunCoordinator(
      runStore,
      snapshotStore,
      {
        now: () => new Date("2026-11-29T03:00:01.000Z"),
        leaseMilliseconds: 60_000,
        createLeaseToken: () => "terminal-integrity-worker",
      },
    );
    const completed = await coordinator.execute(
      runInput(),
      dataset(),
      adapters(),
    );
    expect(completed.run.status).toBe("completed");
    expect(completed.run.artifacts).toHaveLength(4);

    hideSnapshots = true;
    await expect(
      coordinator.execute(runInput(), dataset(), adapters()),
    ).rejects.toThrow(/artifact history does not match/i);
  });

  it("rejects duplicate terminal artifact references that would orphan a snapshot", async () => {
    const backingRunStore = new InMemoryExperimentRunStore();
    const snapshotStore = new InMemoryExperimentSnapshotStore();
    let corruptTerminalReplay = false;
    const runStore = {
      claim: async (
        input: Parameters<InMemoryExperimentRunStore["claim"]>[0],
      ) => {
        const claim = await backingRunStore.claim(input);
        if (!corruptTerminalReplay || claim.kind !== "terminal") return claim;
        const artifacts = claim.run.artifacts;
        if (artifacts.length < 2)
          throw new Error("Test requires multiple artifacts.");
        const duplicateArtifacts = artifacts.map((artifact, index) =>
          index === artifacts.length - 1 ? artifacts[0]! : artifact,
        );
        return {
          ...claim,
          run: { ...claim.run, artifacts: duplicateArtifacts },
        };
      },
      save: (input: Parameters<InMemoryExperimentRunStore["save"]>[0]) =>
        backingRunStore.save(input),
      renew: (input: Parameters<InMemoryExperimentRunStore["renew"]>[0]) =>
        backingRunStore.renew(input),
      get: (runId: string) => backingRunStore.get(runId),
    };
    const coordinator = new ResearchPipelineRunCoordinator(
      runStore,
      snapshotStore,
      {
        now: () => new Date("2026-11-29T03:00:01.000Z"),
        leaseMilliseconds: 60_000,
        createLeaseToken: () => "terminal-bijection-worker",
      },
    );
    const completed = await coordinator.execute(
      runInput(),
      dataset(),
      adapters(),
    );
    expect(completed.run.status).toBe("completed");
    expect(completed.run.artifacts).toHaveLength(4);
    expect(await snapshotStore.listByRun(completed.run.runId)).toHaveLength(4);

    corruptTerminalReplay = true;
    await expect(
      coordinator.execute(runInput(), dataset(), adapters()),
    ).rejects.toThrow(/duplicate artifact references|one-to-one match/i);
  });

  it("recomputes terminal snapshot payload hashes before returning a replay", async () => {
    const runStore = new InMemoryExperimentRunStore();
    const backingSnapshots = new InMemoryExperimentSnapshotStore();
    let corruptRead = false;
    const snapshotStore: ExperimentSnapshotStore = {
      append: (snapshot) => backingSnapshots.append(snapshot),
      get: (snapshotId) => backingSnapshots.get(snapshotId),
      listByRun: async (runId) => {
        const snapshots = await backingSnapshots.listByRun(runId);
        return corruptRead
          ? snapshots.map((snapshot, index) =>
              index === 0
                ? { ...snapshot, payload: { corrupted: true } }
                : snapshot,
            )
          : snapshots;
      },
    };
    const coordinator = new ResearchPipelineRunCoordinator(
      runStore,
      snapshotStore,
      {
        now: () => new Date("2026-11-29T03:00:01.000Z"),
        leaseMilliseconds: 60_000,
        createLeaseToken: () => "terminal-hash-worker",
      },
    );
    const completed = await coordinator.execute(
      runInput(),
      dataset(),
      adapters(),
    );
    expect(completed.run.status).toBe("completed");

    corruptRead = true;
    await expect(
      coordinator.execute(runInput(), dataset(), adapters()),
    ).rejects.toThrow(/payload hash is invalid/i);
  });

  it("returns failed attempts as terminal records instead of reopening the same runId", async () => {
    const { coordinator } = makeCoordinator();
    const failed = await coordinator.execute(
      runInput(),
      dataset(),
      adapters({ failWalkForward: true }),
    );
    const replay = await coordinator.execute(runInput(), dataset(), adapters());
    expect(failed.run.status).toBe("failed");
    expect(replay.run).toEqual(failed.run);
    expect(replay.pipeline).toBeNull();
  });

  it("rejects a concurrent execution while another worker owns the lease", async () => {
    const { coordinator, runStore } = makeCoordinator();
    let release!: () => void;
    const waitForRelease = new Promise<void>((resolve) => {
      release = resolve;
    });
    const firstExecution = coordinator.execute(
      runInput(),
      dataset(),
      adapters({ waitForRelease }),
    );

    for (let attempt = 0; attempt < 100; attempt += 1) {
      if ((await runStore.get(runInput().runId))?.status === "running") break;
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    expect((await runStore.get(runInput().runId))?.status).toBe("running");
    await expect(
      coordinator.execute(runInput(), dataset(), adapters()),
    ).rejects.toBeInstanceOf(RunAlreadyInProgressError);

    release();
    const completed = await firstExecution;
    expect(completed.run.status).toBe("completed");
  });

  it("prevents a late stale worker from committing after a replacement worker completes", async () => {
    const runStore = new InMemoryExperimentRunStore();
    const snapshotStore = new InMemoryExperimentSnapshotStore();
    const input = runInput();
    let currentTime = Date.parse("2026-11-29T03:00:00.000Z");
    let releaseOldWorker!: () => void;
    let signalP3Started!: () => void;
    const oldWorkerGate = new Promise<void>((resolve) => {
      releaseOldWorker = resolve;
    });
    const p3Started = new Promise<void>((resolve) => {
      signalP3Started = resolve;
    });
    const oldWorker = new ResearchPipelineRunCoordinator(
      runStore,
      snapshotStore,
      {
        now: () => new Date(currentTime),
        leaseMilliseconds: 1_000,
        createLeaseToken: () => "old-worker-token",
      },
    );

    const oldExecutionPromise = oldWorker.execute(
      input,
      dataset(),
      adapters({
        p3WaitForRelease: oldWorkerGate,
        onP3Started: signalP3Started,
      }),
    );
    await p3Started;

    currentTime += 2_000;
    const replacementWorker = new ResearchPipelineRunCoordinator(
      runStore,
      snapshotStore,
      {
        now: () => new Date(currentTime),
        leaseMilliseconds: 60_000,
        createLeaseToken: () => "replacement-worker-token",
      },
    );
    const replacementExecution = await replacementWorker.execute(
      input,
      dataset(),
      adapters(),
    );
    expect(replacementExecution.run.status).toBe("completed");
    const committedSnapshots = await snapshotStore.listByRun(input.runId);
    expect(committedSnapshots).toHaveLength(4);

    releaseOldWorker();
    const staleExecution = await oldExecutionPromise;
    expect(staleExecution.run.status).toBe("failed");
    expect(staleExecution.error).toMatch(/lease expired or was lost/i);
    expect(await runStore.get(input.runId)).toEqual(replacementExecution.run);
    expect(await snapshotStore.listByRun(input.runId)).toEqual(
      committedSnapshots,
    );
  });

  it("fences an expired worker after a new lease owner takes over", async () => {
    const store = new InMemoryExperimentRunStore();
    const run = {
      ...runInput(),
      artifacts: [],
    } as const;
    const first = await store.claim({
      run,
      requestHash: hash,
      now: "2026-11-29T03:00:00.000Z",
      leaseMilliseconds: 1_000,
      token: "worker-one",
    });
    expect(first.kind).toBe("acquired");

    const second = await store.claim({
      run,
      requestHash: hash,
      now: "2026-11-29T03:00:02.000Z",
      leaseMilliseconds: 1_000,
      token: "worker-two",
    });
    expect(second.kind).toBe("acquired");

    await expect(
      store.renew({
        runId: run.runId,
        token: "worker-one",
        now: "2026-11-29T03:00:02.100Z",
        leaseMilliseconds: 1_000,
      }),
    ).rejects.toThrow(/lease expired or was lost/i);
  });

  it("treats the exact lease-expiry instant as expired", async () => {
    const store = new InMemoryExperimentRunStore();
    const run = { ...runInput(), artifacts: [] } as const;
    const first = await store.claim({
      run,
      requestHash: hash,
      now: "2026-11-29T03:00:00.000Z",
      leaseMilliseconds: 1_000,
      token: "boundary-owner",
    });
    expect(first.kind).toBe("acquired");

    await expect(
      store.renew({
        runId: run.runId,
        token: "boundary-owner",
        now: "2026-11-29T03:00:01.000Z",
        leaseMilliseconds: 1_000,
      }),
    ).rejects.toThrow(/lease expired or was lost/i);

    const takeover = await store.claim({
      run,
      requestHash: hash,
      now: "2026-11-29T03:00:01.000Z",
      leaseMilliseconds: 1_000,
      token: "boundary-successor",
    });
    expect(takeover.kind).toBe("acquired");
  });

  it("rejects a regressing or non-canonical lease clock", async () => {
    const store = new InMemoryExperimentRunStore();
    const run = { ...runInput(), artifacts: [] } as const;
    await store.claim({
      run,
      requestHash: hash,
      now: "2026-11-29T03:00:00.000Z",
      leaseMilliseconds: 10_000,
      token: "clock-owner",
    });

    await expect(
      store.renew({
        runId: run.runId,
        token: "clock-owner",
        now: "2026-11-29T02:59:59.999Z",
        leaseMilliseconds: 10_000,
      }),
    ).rejects.toThrow(/clock moved backwards/i);
    await expect(
      store.claim({
        run,
        requestHash: hash,
        now: "2026-11-29T02:59:59.999Z",
        leaseMilliseconds: 10_000,
        token: "clock-rollback-claim",
      }),
    ).rejects.toThrow(/clock moved backwards/i);
    await expect(
      store.renew({
        runId: run.runId,
        token: "clock-owner",
        now: "2026-11-29",
        leaseMilliseconds: 10_000,
      }),
    ).rejects.toThrow(/canonical UTC ISO timestamp/i);
    await expect(
      store.renew({
        runId: run.runId,
        token: "clock-owner",
        now: "2026-11-29T03:00:00.001Z",
        leaseMilliseconds: 10_000,
      }),
    ).resolves.toBeUndefined();
  });

  it("rejects mismatched dataset identity before reserving a run", async () => {
    const { coordinator, runStore } = makeCoordinator();
    await expect(
      coordinator.execute(
        runInput(),
        {
          ...dataset(),
          contentHash: "sha256:" + "b".repeat(64),
        },
        adapters(),
      ),
    ).rejects.toThrow(/dataset hash does not match/i);
    expect(await runStore.get(runInput().runId)).toBeUndefined();
  });
  it("uses the deterministic pipeline request hash as part of run replay identity", async () => {
    const { coordinator } = makeCoordinator();
    const roles = [
      "buildContext",
      "runP3Measurements",
      "runNullValidation",
      "runWalkForwardValidation",
      "runConformalValidation",
    ];
    const makeProvenance = (changedConfigHash = false) =>
      createDeterministicPipelineProvenance({
        pipelineVersion: "p5.8.3",
        datasetConsensusHash: hash,
        adapters: roles.map((roleId) => ({
          adapterId: roleId,
          roleId,
          algorithmId: roleId + ".algorithm",
          algorithmVersion: "1.0.0",
          implementationHash: hash,
          datasetConsensusHash: hash,
          configHash:
            changedConfigHash && roleId === "runP3Measurements"
              ? "sha256:" + "b".repeat(64)
              : hash,
          seedSpec: createDeterministicSeedSpec({
            rootSeed: "coordinator-root",
            roleStreamKey: "role:" + roleId,
          }),
        })),
      });
    const firstProvenance = await makeProvenance();
    const initial = {
      ...runInput(),
      configuration: {
        ...runInput().configuration,
        pipelineVersion: "p5.8.3",
        deterministicProvenance: firstProvenance,
      },
    };
    const first = await coordinator.execute(initial, dataset(), adapters());
    expect(first.run.status).toBe("completed");

    const changedProvenance = await makeProvenance(true);
    const changed = {
      ...initial,
      configuration: {
        ...initial.configuration,
        deterministicProvenance: changedProvenance,
      },
    };
    expect(changedProvenance.pipelineRequestHash).not.toBe(
      firstProvenance.pipelineRequestHash,
    );
    await expect(
      coordinator.execute(changed, dataset(), adapters()),
    ).rejects.toBeInstanceOf(RunIdempotencyConflictError);
  });

  it("treats uppercase and lowercase SHA-256 request fingerprints as the same reservation", async () => {
    const store = new InMemoryExperimentRunStore();
    const run = validateExperimentRunRecord({
      ...runInput(),
      status: "queued",
      artifacts: [],
    });
    const first = await store.claim({
      run,
      requestHash: hash.toUpperCase(),
      now: "2026-11-29T03:00:00.000Z",
      leaseMilliseconds: 60_000,
      token: "uppercase-hash-owner",
    });
    const replay = await store.claim({
      run,
      requestHash: hash,
      now: "2026-11-29T03:00:00.001Z",
      leaseMilliseconds: 60_000,
      token: "lowercase-hash-replay",
    });
    expect(first.kind).toBe("acquired");
    expect(replay.kind).toBe("busy");
  });

  it("rejects reordering previously persisted artifacts", async () => {
    const store = new InMemoryExperimentRunStore();
    const queued = validateExperimentRunRecord({
      ...runInput(),
      status: "queued",
      artifacts: [],
    });
    const claim = await store.claim({
      run: queued,
      requestHash: hash,
      now: "2026-11-29T03:00:00.000Z",
      leaseMilliseconds: 60_000,
      token: "artifact-order-worker",
    });
    expect(claim.kind).toBe("acquired");
    if (claim.kind !== "acquired")
      throw new Error("Artifact-order test failed to acquire its run.");

    const artifactA = {
      artifactId: "artifact-a",
      stage: "p3_measurement" as const,
      methodId: "method-a",
      methodVersion: "1.0.0",
      contentHash: hash,
      mediaType: "application/json",
    };
    const artifactB = { ...artifactA, artifactId: "artifact-b" };
    const artifactC = { ...artifactA, artifactId: "artifact-c" };
    const running = validateExperimentRunRecord({
      ...queued,
      status: "running",
      startedAt: "2026-11-29T03:00:01.000Z",
      artifacts: [artifactA, artifactB],
    });
    await store.save({
      run: running,
      token: claim.token,
      now: "2026-11-29T03:00:01.000Z",
      leaseMilliseconds: 60_000,
    });

    const reordered = validateExperimentRunRecord({
      ...running,
      artifacts: [artifactB, artifactA, artifactC],
    });
    await expect(
      store.save({
        run: reordered,
        token: claim.token,
        now: "2026-11-29T03:00:02.000Z",
        leaseMilliseconds: 60_000,
      }),
    ).rejects.toThrow(/append-only and must retain their original order/i);
  });
});
