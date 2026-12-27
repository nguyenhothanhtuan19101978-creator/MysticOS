import { describe, expect, it } from "vitest";
import {
  createDeterministicPipelineProvenance,
  createDeterministicSeedSpec,
  REQUIRED_PIPELINE_ADAPTER_ROLES,
} from "./DeterministicResearch";
import { hashExperimentSnapshotPayload } from "./ImmutableSnapshotStore";
import {
  P3MeasurementAdapterRegistry,
  type P3MeasurementAdapterDescriptor,
} from "./P3MeasurementAdapterRegistry";
import { verifyP3MeasurementRunBinding } from "./P3MeasurementRunBinding";
import type { ExperimentRunConfiguration } from "./ExperimentRunContracts";

const HASH = "sha256:" + "a".repeat(64);
const OTHER_HASH = "sha256:" + "b".repeat(64);
const DATASET_HASH = "sha256:" + "c".repeat(64);

function descriptor(
  overrides: Partial<P3MeasurementAdapterDescriptor> = {},
): P3MeasurementAdapterDescriptor {
  return {
    adapterId: "runP3Measurements",
    adapterVersion: "1.0.0",
    stage: "p3_measurement",
    implementationHash: HASH,
    sourceRevision: "git:p3-binding",
    ...overrides,
  };
}

function registerProduction(registry: P3MeasurementAdapterRegistry): void {
  const entry = descriptor();
  registry.registerRegionalProductionAdapter(entry, {
    adapterId: entry.adapterId,
    adapterVersion: entry.adapterVersion,
    hmmParameterSets: [],
    tirConfiguration: {
      gate: {
        gateId: "p3-tir-not-scored",
        gateVersion: "1.0.0",
        minimumZScore: 2,
      },
      aggregation: { method: "gated-geometric-mean", version: "1.0.0" },
    },
  });
}

async function configuration(): Promise<ExperimentRunConfiguration> {
  const adapters = REQUIRED_PIPELINE_ADAPTER_ROLES.map((adapterId) => ({
    adapterId,
    adapterVersion: "1.0.0",
    implementationHash: HASH,
    sourceRevision:
      adapterId === "runP3Measurements" ? "git:p3-binding" : "git:pipeline",
  }));
  const deterministicProvenance = await createDeterministicPipelineProvenance({
    pipelineVersion: "p5.8.3",
    datasetConsensusHash: DATASET_HASH,
    adapters: REQUIRED_PIPELINE_ADAPTER_ROLES.map((roleId) => ({
      adapterId: roleId,
      roleId,
      algorithmId: roleId + ".algorithm",
      algorithmVersion: "1.0.0",
      implementationHash: HASH,
      datasetConsensusHash: DATASET_HASH,
      configHash: HASH,
      seedSpec: createDeterministicSeedSpec({
        rootSeed: "p3-binding-test",
        roleStreamKey: "role:" + roleId,
      }),
    })),
  });
  return {
    window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 20 },
    methods: [{ methodId: "csi-v1", methodVersion: "1.0.0" }],
    nullModels: [],
    hypothesis: { hypothesisId: "p3-binding", hypothesisVersion: "1.0.0" },
    pipelineVersion: "p5.8.3",
    adapterManifestHash: await hashExperimentSnapshotPayload(adapters),
    adapters,
    deterministicProvenance,
  };
}

describe("verifyP3MeasurementRunBinding", () => {
  it("binds the source-bound P3 executor to its full pipeline and deterministic role entries", async () => {
    const registry = new P3MeasurementAdapterRegistry();
    registerProduction(registry);
    const binding = await verifyP3MeasurementRunBinding(
      await configuration(),
      registry,
    );
    expect(binding.manifestHash).toBe(await registry.manifestHash());
    expect(binding.descriptor.adapterId).toBe("runP3Measurements");
    expect(binding.sourceBoundAttestation.entrypointId).toBe(
      "regional-p3-consensus-verified-v1",
    );
    expect(Object.isFrozen(binding)).toBe(true);
  });

  it("rejects metadata-only or caller-registered P3 executors", async () => {
    const registry = new P3MeasurementAdapterRegistry();
    const entry = descriptor();
    registry.register(entry);
    registry.registerExecutor(entry, async () => {
      throw new Error("generic executor must not be promoted");
    });
    await expect(
      verifyP3MeasurementRunBinding(await configuration(), registry),
    ).rejects.toThrow(/registerRegionalProductionAdapter/i);
  });

  it("rejects P3 descriptor drift against the complete pipeline manifest", async () => {
    const registry = new P3MeasurementAdapterRegistry();
    registerProduction(registry);
    const config = await configuration();
    const adapters = config.adapters!.map((adapter) =>
      adapter.adapterId === "runP3Measurements"
        ? { ...adapter, sourceRevision: "git:drift" }
        : adapter,
    );
    await expect(
      verifyP3MeasurementRunBinding(
        {
          ...config,
          adapters,
          adapterManifestHash: await hashExperimentSnapshotPayload(adapters),
        },
        registry,
      ),
    ).rejects.toThrow(/does not match the registered P3 measurement adapter/i);
  });

  it("rejects deterministic P3 implementation drift", async () => {
    const registry = new P3MeasurementAdapterRegistry();
    registerProduction(registry);
    const config = await configuration();
    const deterministicProvenance = {
      ...config.deterministicProvenance!,
      adapters: config.deterministicProvenance!.adapters.map((adapter) =>
        adapter.roleId === "runP3Measurements"
          ? { ...adapter, implementationHash: OTHER_HASH }
          : adapter,
      ),
    };
    await expect(
      verifyP3MeasurementRunBinding(
        {
          ...config,
          deterministicProvenance,
        },
        registry,
      ),
    ).rejects.toThrow(/Deterministic provenance does not match/i);
  });
});
