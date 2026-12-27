import { describe, expect, it } from "vitest";
import {
  P3MeasurementAdapterRegistry,
  type P3MeasurementAdapterDescriptor,
} from "./P3MeasurementAdapterRegistry";

const HASH_A = "sha256:" + "a".repeat(64);
const HASH_B = "sha256:" + "b".repeat(64);

function descriptor(
  overrides: Partial<P3MeasurementAdapterDescriptor> = {},
): P3MeasurementAdapterDescriptor {
  return {
    adapterId: "regional-p3",
    adapterVersion: "1.0.0",
    stage: "p3_measurement",
    implementationHash: HASH_A,
    sourceRevision: "a".repeat(40),
    ...overrides,
  };
}

describe("P3MeasurementAdapterRegistry", () => {
  it("registers immutable descriptors and returns a stable sorted manifest", async () => {
    const registry = new P3MeasurementAdapterRegistry();
    registry.register(descriptor());
    registry.register(
      descriptor({
        adapterId: "regional-p3-secondary",
        implementationHash: HASH_B,
      }),
    );

    expect(
      registry.resolve({
        adapterId: "regional-p3",
        adapterVersion: "1.0.0",
        stage: "p3_measurement",
      }).implementationHash,
    ).toBe(HASH_A);
    expect(registry.list().map((entry) => entry.adapterId)).toEqual([
      "regional-p3",
      "regional-p3-secondary",
    ]);
    expect(await registry.manifestHash()).toMatch(
      /^sha256:[a-f0-9]{64}$/,
    );
    expect(Object.isFrozen(registry.list())).toBe(true);
  });

  it("fails closed for an unregistered identity or version", () => {
    const registry = new P3MeasurementAdapterRegistry();
    registry.register(descriptor());

    expect(() =>
      registry.resolve({
        adapterId: "regional-p3",
        adapterVersion: "2.0.0",
        stage: "p3_measurement",
      }),
    ).toThrow(/not registered/i);
  });

  it("rejects duplicate identities and never replaces the pinned hash", () => {
    const registry = new P3MeasurementAdapterRegistry();
    registry.register(descriptor());

    expect(() =>
      registry.register(
        descriptor({ implementationHash: HASH_B }),
      ),
    ).toThrow(/cannot be replaced/i);
    expect(
      registry.resolve({
        adapterId: "regional-p3",
        adapterVersion: "1.0.0",
        stage: "p3_measurement",
      }).implementationHash,
    ).toBe(HASH_A);
  });

  it("rejects malformed implementation hashes", () => {
    const registry = new P3MeasurementAdapterRegistry();

    expect(() =>
      registry.register(
        descriptor({ implementationHash: "not-a-hash" }),
      ),
    ).toThrow(/SHA-256/i);
  });

  it("binds a generic executor to the exact descriptor but does not promote it", () => {
    const registry = new P3MeasurementAdapterRegistry();
    const entry = descriptor();
    const executor = async () => {
      throw new Error("fixture executor must not be invoked");
    };
    registry.register(entry);
    registry.registerExecutor(
      {
        adapterId: entry.adapterId,
        adapterVersion: entry.adapterVersion,
        stage: entry.stage,
      },
      executor,
    );

    expect(
      registry.resolveExecutorForStage().execute,
    ).toBe(executor);
    expect(registry.isSourceBoundExecutor(entry)).toBe(false);
    expect(() =>
      registry.assertRegionalProductionExecutor(),
    ).toThrow(/registerRegionalProductionAdapter/i);
  });

  it("rejects replacement of a registered executor", () => {
    const registry = new P3MeasurementAdapterRegistry();
    const entry = descriptor();
    registry.register(entry);
    const executor = async () => {
      throw new Error("fixture executor must not be invoked");
    };
    registry.registerExecutor(entry, executor);

    expect(() =>
      registry.registerExecutor(entry, executor),
    ).toThrow(/cannot be replaced/i);
  });

  it("fails closed when a descriptor has no executable handler", () => {
    const registry = new P3MeasurementAdapterRegistry();
    registry.register(descriptor());

    expect(() =>
      registry.resolveExecutorForStage(),
    ).toThrow(/no executable handler/i);
    expect(() =>
      registry.assertRegionalProductionExecutor(),
    ).toThrow(/registerRegionalProductionAdapter/i);
  });

  it("constructs source-bound executors only through the regional production factory", () => {
    const registry = new P3MeasurementAdapterRegistry();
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
        aggregation: {
          method: "gated-geometric-mean",
          version: "1.0.0",
        },
      },
    });

    expect(registry.isSourceBoundExecutor(entry)).toBe(true);
    expect(registry.sourceBoundAttestation(entry)).toEqual({
      adapterId: entry.adapterId,
      adapterVersion: entry.adapterVersion,
      stage: "p3_measurement",
      implementationHash: HASH_A,
      entrypointId: "regional-p3-consensus-verified-v1",
    });
    expect(() =>
      registry.assertRegionalProductionExecutor(),
    ).not.toThrow();
  });

  it("rejects a factory configuration whose adapter identity differs from the descriptor", () => {
    const registry = new P3MeasurementAdapterRegistry();
    const entry = descriptor();

    expect(() =>
      registry.registerRegionalProductionAdapter(entry, {
        adapterId: "other-adapter",
        adapterVersion: entry.adapterVersion,
        hmmParameterSets: [],
        tirConfiguration: {
          gate: {
            gateId: "p3-tir-not-scored",
            gateVersion: "1.0.0",
            minimumZScore: 2,
          },
          aggregation: {
            method: "gated-geometric-mean",
            version: "1.0.0",
          },
        },
      }),
    ).toThrow(/must match/i);
    expect(registry.list()).toHaveLength(0);
  });
});
