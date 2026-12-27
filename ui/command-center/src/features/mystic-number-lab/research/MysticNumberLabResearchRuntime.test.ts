import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createMysticNumberLabResearchRuntime,
  type MysticNumberLabResearchRuntime,
} from "./MysticNumberLabResearchRuntime";
import {
  createDeterministicPipelineProvenance,
  createDeterministicSeedSpec,
} from "./DeterministicResearch";
import {
  P4ValidationAdapterRegistry,
  createP4SourceBoundExecutorAttestation,
} from "./P4ValidationAdapterRegistry";
import { P3MeasurementAdapterRegistry } from "./P3MeasurementAdapterRegistry";

const indexedDBOpen = vi.fn();
const datasetHash = "sha256:" + "a".repeat(64);

function createRuntime(): MysticNumberLabResearchRuntime {
  vi.stubGlobal("indexedDB", { open: indexedDBOpen } as unknown as IDBFactory);
  return createMysticNumberLabResearchRuntime();
}

function stubSha256(): void {
  vi.stubGlobal("crypto", {
    subtle: {
      digest: vi.fn(async () => new Uint8Array(32).buffer),
    },
  } as unknown as Crypto);
}

async function deterministicProvenance() {
  const roles = [
    "buildContext",
    "runP3Measurements",
    "runNullValidation",
    "runWalkForwardValidation",
    "runConformalValidation",
  ];
  return createDeterministicPipelineProvenance({
    pipelineVersion: "p5.8.3",
    datasetConsensusHash: datasetHash,
    adapters: roles.map((roleId) => ({
      adapterId: roleId,
      roleId,
      algorithmId: roleId + ".algorithm",
      algorithmVersion: "1.0.0",
      implementationHash: "sha256:" + "a".repeat(64),
      datasetConsensusHash: datasetHash,
      configHash: "sha256:" + "b".repeat(64),
      seedSpec: createDeterministicSeedSpec({
        rootSeed: "runtime-test-root",
        roleStreamKey: "role:" + roleId,
      }),
    })),
  });
}

function createSourceBoundP3Registry(): P3MeasurementAdapterRegistry {
  const registry = new P3MeasurementAdapterRegistry();
  registry.registerRegionalProductionAdapter(
    {
      adapterId: "runP3Measurements",
      adapterVersion: "1",
      stage: "p3_measurement",
      implementationHash: "sha256:" + "a".repeat(64),
      sourceRevision: "git:a",
    },
    {
      adapterId: "runP3Measurements",
      adapterVersion: "1",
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
  return registry;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  indexedDBOpen.mockReset();
});

describe("MysticNumberLabResearchRuntime", () => {
  it("constructs without opening IndexedDB until an operation is requested", () => {
    const runtime = createRuntime();
    expect(indexedDBOpen).not.toHaveBeenCalled();
    runtime.close();
    expect(indexedDBOpen).not.toHaveBeenCalled();
  });

  it("rejects a complete metadata registry unless every stage uses source-bound registration", () => {
    const registry = new P4ValidationAdapterRegistry();
    const stages = [
      ["p4-null", "p4_null_validation"],
      ["p4-walk-forward", "p4_walk_forward_validation"],
      ["p4-conformal", "p4_conformal_validation"],
    ] as const;
    for (const [adapterId, stage] of stages) {
      registry.register({
        adapterId,
        adapterVersion: "1.0.0",
        stage,
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:registry",
      });
      registry.registerExecutor(
        {
          adapterId,
          adapterVersion: "1.0.0",
          stage,
        },
        (async () => ({}) as never) as never,
      );
    }
    expect(() =>
      createMysticNumberLabResearchRuntime({
        p4ValidationRegistry: registry,
      }),
    ).toThrow(/registerSourceBoundExecutor/i);
    expect(indexedDBOpen).not.toHaveBeenCalled();
  });

  it("rejects an incomplete P4 runtime registry before constructing durable stores", () => {
    const registry = new P4ValidationAdapterRegistry();
    registry.register({
      adapterId: "p4-null",
      adapterVersion: "1.0.0",
      stage: "p4_null_validation",
      implementationHash: "sha256:" + "a".repeat(64),
      sourceRevision: "git:registry",
    });
    expect(() =>
      createMysticNumberLabResearchRuntime({
        p4ValidationRegistry: registry,
      }),
    ).toThrow(/exactly one adapter for each null, walk-forward and conformal/i);
    expect(indexedDBOpen).not.toHaveBeenCalled();
  });

  it("fails fast for every public read API after close", async () => {
    const runtime = createRuntime();
    runtime.close();

    await expect(runtime.getRun("run-closed")).rejects.toThrow(
      "runtime is closed",
    );
    await expect(runtime.listRuns()).rejects.toThrow("runtime is closed");
    await expect(runtime.listRunsPage()).rejects.toThrow("runtime is closed");
    await expect(runtime.listSnapshots("run-closed")).rejects.toThrow(
      "runtime is closed",
    );
    expect(indexedDBOpen).not.toHaveBeenCalled();
  });

  it("rejects malformed cursor pagination before opening IndexedDB", async () => {
    const runtime = createRuntime();
    await expect(
      runtime.listRunsPage({
        after: { createdAt: "not-a-canonical-timestamp", runId: "cursor-run" },
      }),
    ).rejects.toThrow(/canonical createdAt timestamp/i);
    await expect(runtime.listRunsPage({ limit: 0 })).rejects.toThrow(
      /limit 1..500/i,
    );
    expect(indexedDBOpen).not.toHaveBeenCalled();
    runtime.close();
  });

  it("does not close while execute is in flight, including during async manifest hashing", async () => {
    stubSha256();
    const runtime = createRuntime();
    const deterministic = await deterministicProvenance();
    const adapters = [
      {
        adapterId: "buildContext",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runP3Measurements",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runNullValidation",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
    ];
    const adapterManifestHash = "sha256:" + "0".repeat(64);
    const execution = runtime.execute(
      {
        configuration: {
          pipelineVersion: "p5.8.3",
          adapters,
          adapterManifestHash,
          deterministicProvenance: deterministic,
        },
      } as never,
      { contentHash: datasetHash } as never,
      {} as never,
    );
    expect(() => runtime.close()).toThrow(/execution\(s\) are active/i);
    await expect(execution).rejects.toThrow(/P3 measurement registry/i);
    expect(() => runtime.close()).not.toThrow();
    expect(indexedDBOpen).not.toHaveBeenCalled();
  });

  it("wires the first-class P4 registry into the coordinator and rejects source-revision drift before storage opens", async () => {
    stubSha256();
    vi.stubGlobal("indexedDB", {
      open: indexedDBOpen,
    } as unknown as IDBFactory);
    const registry = new P4ValidationAdapterRegistry();
    const implementationHash = "sha256:" + "a".repeat(64);
    registry.register({
      adapterId: "runNullValidation",
      adapterVersion: "1",
      stage: "p4_null_validation",
      implementationHash,
      sourceRevision: "git:registry",
    });
    registry.register({
      adapterId: "runWalkForwardValidation",
      adapterVersion: "1",
      stage: "p4_walk_forward_validation",
      implementationHash,
      sourceRevision: "git:registry",
    });
    registry.register({
      adapterId: "runConformalValidation",
      adapterVersion: "1",
      stage: "p4_conformal_validation",
      implementationHash,
      sourceRevision: "git:registry",
    });
    for (const entry of registry.list()) {
      registry.registerSourceBoundExecutor(
        {
          adapterId: entry.adapterId,
          adapterVersion: entry.adapterVersion,
          stage: entry.stage,
        },
        (async () => ({}) as never) as never,
        createP4SourceBoundExecutorAttestation(entry),
      );
    }
    const runtime = createMysticNumberLabResearchRuntime({
      p3MeasurementRegistry: createSourceBoundP3Registry(),
      p4ValidationRegistry: registry,
    });
    const deterministic = await deterministicProvenance();
    const adapters = [
      "buildContext",
      "runP3Measurements",
      "runNullValidation",
      "runWalkForwardValidation",
      "runConformalValidation",
    ].map((adapterId) => ({
      adapterId,
      adapterVersion: "1",
      implementationHash,
      sourceRevision: "git:a",
    }));
    const input = {
      schemaVersion: 1,
      runId: "runtime-p4-registry-binding",
      experimentId: "runtime-p4-registry-binding",
      status: "queued",
      createdAt: "2026-11-29T03:00:00.000Z",
      dataset: {
        datasetVersion: "dataset-v1",
        lotteryTypeId: "lotto",
        regionId: "north",
        definitionVersion: "1",
        drawCount: 20,
        contentHash: datasetHash,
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
        nullModels: [],
        hypothesis: {
          hypothesisId: "hypothesis-runtime",
          hypothesisVersion: "1.0.0",
        },
        pipelineVersion: "p5.8.3",
        adapterManifestHash: "sha256:" + "0".repeat(64),
        adapters,
        deterministicProvenance: deterministic,
      },
      artifacts: [],
    };
    await expect(
      runtime.execute(
        input as never,
        { contentHash: datasetHash } as never,
        {} as never,
      ),
    ).rejects.toThrow(/does not match registered P4 adapter/i);
    expect(indexedDBOpen).not.toHaveBeenCalled();
    runtime.close();
  });

  it("requires pipeline version and adapter provenance before opening durable storage", async () => {
    const runtime = createRuntime();
    await expect(
      runtime.execute({ configuration: {} } as never, {} as never, {} as never),
    ).rejects.toThrow(/pipelineVersion.*adapter provenance/i);
    expect(indexedDBOpen).not.toHaveBeenCalled();
    runtime.close();
  });

  it("allows Local/Dev execution to omit Production provenance and approval metadata", async () => {
    vi.stubGlobal("indexedDB", {
      open: indexedDBOpen,
    } as unknown as IDBFactory);
    const runtime = createMysticNumberLabResearchRuntime({
      executionMode: "local-dev",
    });
    await expect(
      runtime.execute(
        { schemaVersion: 1, configuration: {} } as never,
        {} as never,
        {} as never,
      ),
    ).rejects.toThrow(/runId is required/i);
    expect(indexedDBOpen).not.toHaveBeenCalled();
    runtime.close();
  });

  it("rejects Local/Dev execution mode outside a Vite development build", () => {
    vi.stubEnv("DEV", false);
    expect(() =>
      createMysticNumberLabResearchRuntime({
        executionMode: "local-dev",
      }),
    ).toThrow(/only in Vite development builds/i);
    expect(indexedDBOpen).not.toHaveBeenCalled();
  });

  it("rejects an adapter manifest whose content hash does not match", async () => {
    stubSha256();
    const runtime = createRuntime();
    const deterministic = await deterministicProvenance();
    const adapters = [
      {
        adapterId: "buildContext",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runP3Measurements",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runNullValidation",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
    ];
    await expect(
      runtime.execute(
        {
          configuration: {
            pipelineVersion: "p5.8.3",
            adapterManifestHash: "sha256:" + "f".repeat(64),
            adapters,
            deterministicProvenance: deterministic,
          },
        } as never,
        {} as never,
        {} as never,
      ),
    ).rejects.toThrow(/manifest hash does not match/i);
    expect(indexedDBOpen).not.toHaveBeenCalled();
    runtime.close();
  });
  it("rejects a deterministic pipeline request hash that no longer matches its adapter provenance", async () => {
    stubSha256();
    const runtime = createRuntime();
    const deterministic = await deterministicProvenance();
    const adapters = [
      {
        adapterId: "buildContext",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runP3Measurements",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runNullValidation",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
    ];
    const tampered = {
      ...deterministic,
      pipelineRequestHash: "sha256:" + "f".repeat(64),
    };
    await expect(
      runtime.execute(
        {
          configuration: {
            pipelineVersion: "p5.8.3",
            adapterManifestHash: "sha256:" + "0".repeat(64),
            adapters,
            deterministicProvenance: tampered,
          },
        } as never,
        { contentHash: datasetHash } as never,
        {} as never,
      ),
    ).rejects.toThrow(/pipeline request hash does not match/i);
    expect(indexedDBOpen).not.toHaveBeenCalled();
    runtime.close();
  });

  it("rejects disagreement between deterministic and legacy manifest implementation hashes", async () => {
    stubSha256();
    const runtime = createRuntime();
    const deterministic = await deterministicProvenance();
    const adapters = [
      {
        adapterId: "buildContext",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runP3Measurements",
        adapterVersion: "1",
        implementationHash: "sha256:" + "b".repeat(64),
        sourceRevision: "git:b",
      },
      {
        adapterId: "runNullValidation",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runWalkForwardValidation",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
      {
        adapterId: "runConformalValidation",
        adapterVersion: "1",
        implementationHash: "sha256:" + "a".repeat(64),
        sourceRevision: "git:a",
      },
    ];
    await expect(
      runtime.execute(
        {
          configuration: {
            pipelineVersion: "p5.8.3",
            adapterManifestHash: "sha256:" + "0".repeat(64),
            adapters,
            deterministicProvenance: deterministic,
          },
        } as never,
        { contentHash: datasetHash } as never,
        {} as never,
      ),
    ).rejects.toThrow(/implementation hash must match the adapter manifest/i);
    expect(indexedDBOpen).not.toHaveBeenCalled();
    runtime.close();
  });
});
