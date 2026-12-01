import { describe, expect, it } from "vitest";
import {
    P4ValidationAdapterRegistry,
    createP4SourceBoundExecutorAttestation,
    persistP4ValidationArtifact
} from "./P4ValidationAdapterRegistry";
import type { P4ValidationArtifact } from "./P4ValidationAdapters";
import { hashExperimentSnapshotPayload, InMemoryExperimentSnapshotStore } from "./ImmutableSnapshotStore";

const HASH_A = "sha256:" + "a".repeat(64);
const HASH_B = "sha256:" + "b".repeat(64);

function descriptor(overrides: Record<string, unknown> = {}) {
    return {
        adapterId: "walk-forward-default",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation" as const,
        implementationHash: HASH_A,
        sourceRevision: "test-revision",
        ...overrides
    };
}

async function artifact(): Promise<P4ValidationArtifact<"p4_walk_forward_validation", { readonly score: number }>> {
    const result = Object.freeze({ score: 0.25 });
    const input = Object.freeze({ datasetContentHash: HASH_B, contextHash: HASH_A, observations: ["fixture"] });
    return {
        schemaVersion: 1,
        stage: "p4_walk_forward_validation",
        preregistration: {
            id: "protocol-1",
            version: "1.0.0",
            configurationHash: HASH_A,
            datasetContentHash: HASH_B,
            contextHash: HASH_A,
            sourceSequenceSelection: {
                stationId: "station-fixture",
                tierId: "tier-fixture",
                withinDrawPosition: 0
            }
        },
        inputHash: await hashExperimentSnapshotPayload(input),
        input,
        resultHash: await hashExperimentSnapshotPayload(result),
        result
    };
}

describe("P4ValidationAdapterRegistry", () => {
    it("registers, resolves and returns a stable sorted manifest", async () => {
        const registry = new P4ValidationAdapterRegistry();
        registry.register(descriptor());
        registry.register(descriptor({
            adapterId: "null-model-default",
            stage: "p4_null_validation",
            implementationHash: HASH_B
        }));

        expect(registry.resolve({
            adapterId: "walk-forward-default",
            adapterVersion: "1.0.0",
            stage: "p4_walk_forward_validation"
        }).implementationHash).toBe(HASH_A);
        expect(registry.list().map(entry => entry.adapterId)).toEqual([
            "null-model-default",
            "walk-forward-default"
        ]);
        expect(await registry.manifestHash()).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(Object.isFrozen(registry.list())).toBe(true);
    });

    it("fails closed for an unregistered identity, version or stage", () => {
        const registry = new P4ValidationAdapterRegistry();
        registry.register(descriptor());
        expect(() => registry.resolve({
            adapterId: "walk-forward-default",
            adapterVersion: "2.0.0",
            stage: "p4_walk_forward_validation"
        })).toThrow(/not registered/i);
        expect(() => registry.resolve({
            adapterId: "walk-forward-default",
            adapterVersion: "1.0.0",
            stage: "p4_null_validation"
        })).toThrow(/not registered/i);
    });

    it("rejects duplicate identities rather than silently replacing implementations", () => {
        const registry = new P4ValidationAdapterRegistry();
        registry.register(descriptor());
        expect(() => registry.register(descriptor({ implementationHash: HASH_B })))
            .toThrow(/cannot be replaced/i);
        expect(registry.resolve({
            adapterId: "walk-forward-default",
            adapterVersion: "1.0.0",
            stage: "p4_walk_forward_validation"
        }).implementationHash).toBe(HASH_A);
    });

    it("binds an executable handler to the exact registered stage identity and never replaces it", async () => {
        const registry = new P4ValidationAdapterRegistry();
        const entry = descriptor();
        registry.register(entry);
        const executor = async () => ({}) as never;
        registry.registerExecutor({
            adapterId: entry.adapterId,
            adapterVersion: entry.adapterVersion,
            stage: entry.stage
        }, executor);
        expect(registry.resolveExecutorForStage("p4_walk_forward_validation").execute)
            .toBe(executor);
        expect(() => registry.registerExecutor({
            adapterId: entry.adapterId,
            adapterVersion: entry.adapterVersion,
            stage: entry.stage
        }, executor)).toThrow(/cannot be replaced/i);
    });

    it("requires the explicit source-bound registration path for production stages", () => {
        const registry = new P4ValidationAdapterRegistry();
        const entry = descriptor();
        registry.register(entry);
        const executor = (async () => ({}) as never) as never;
        registry.registerExecutor({
            adapterId: entry.adapterId,
            adapterVersion: entry.adapterVersion,
            stage: entry.stage
        }, executor);
        expect(registry.isSourceBoundExecutor(entry)).toBe(false);
        expect(() => registry.assertSourceBoundExecutorForStage(entry.stage))
            .toThrow(/registerSourceBoundExecutor/i);
    });

    it("marks only source-bound registrations as eligible for production", () => {
        const registry = new P4ValidationAdapterRegistry();
        const entry = descriptor();
        registry.register(entry);
        const executor = (async () => ({}) as never) as never;
        registry.registerSourceBoundExecutor({
            adapterId: entry.adapterId,
            adapterVersion: entry.adapterVersion,
            stage: entry.stage
        }, executor, createP4SourceBoundExecutorAttestation(entry));
        expect(registry.isSourceBoundExecutor(entry)).toBe(true);
        expect(registry.sourceBoundAttestation(entry)).toMatchObject({
            adapterId: entry.adapterId,
            adapterVersion: entry.adapterVersion,
            stage: entry.stage,
            implementationHash: HASH_A,
            entrypointId: "p4-walk-forward-from-source-sequence-v1"
        });
        expect(() => registry.assertSourceBoundExecutorForStage(entry.stage)).not.toThrow();
    });

    it("rejects attestation whose implementation hash differs from the pinned descriptor", () => {
        const registry = new P4ValidationAdapterRegistry();
        const entry = descriptor();
        registry.register(entry);
        const attestation = {
            ...createP4SourceBoundExecutorAttestation(entry),
            implementationHash: HASH_B
        };
        expect(() => registry.registerSourceBoundExecutor({
            adapterId: entry.adapterId,
            adapterVersion: entry.adapterVersion,
            stage: entry.stage
        }, (async () => ({}) as never) as never, attestation))
            .toThrow(/implementation hash does not match/i);
        expect(registry.isSourceBoundExecutor(entry)).toBe(false);
    });

    it("rejects a source-bound attestation with a stage-mismatched entrypoint", () => {
        const registry = new P4ValidationAdapterRegistry();
        const entry = descriptor();
        registry.register(entry);
        const attestation = {
            ...createP4SourceBoundExecutorAttestation(entry),
            entrypointId: "p4-null-from-source-sequence-v1" as const
        };
        expect(() => registry.registerSourceBoundExecutor({
            adapterId: entry.adapterId,
            adapterVersion: entry.adapterVersion,
            stage: entry.stage
        }, (async () => ({}) as never) as never, attestation))
            .toThrow(/entrypoint does not match/i);
        expect(registry.isSourceBoundExecutor(entry)).toBe(false);
    });

    it("fails closed when a registered descriptor has no executable handler", () => {
        const registry = new P4ValidationAdapterRegistry();
        registry.register(descriptor());
        expect(() => registry.resolveExecutorForStage("p4_walk_forward_validation"))
            .toThrow(/no executable handler/i);
    });

    it("rejects malformed adapter provenance", () => {
        const registry = new P4ValidationAdapterRegistry();
        expect(() => registry.register(descriptor({ implementationHash: "not-a-hash" })))
            .toThrow(/SHA-256/i);
    });
});

describe("persistP4ValidationArtifact", () => {
    it("appends a hash-verified P4 artifact snapshot with preregistration provenance", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const persisted = await persistP4ValidationArtifact({
            store,
            snapshotId: "run-1:p4:walk-forward:1",
            runId: "run-1",
            createdAt: "2026-12-01T01:00:00.000Z",
            artifact: await artifact()
        });

        const snapshot = await store.get(persisted.snapshotId);
        expect(snapshot?.contentHash).toBe(persisted.contentHash);
        expect(snapshot?.payload).toMatchObject({
            artifactKind: "p4-validation-artifact",
            runId: "run-1",
            stage: "p4_walk_forward_validation",
            preregistration: {
                id: "protocol-1",
                configurationHash: HASH_A,
                datasetContentHash: HASH_B,
                contextHash: HASH_A
            },
            inputHash: persisted.artifact.inputHash,
            input: persisted.artifact.input,
            resultHash: persisted.artifact.resultHash,
            result: { score: 0.25 }
        });
    });

    it("preserves append-only semantics and rejects duplicate snapshot IDs", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const input = {
            store,
            snapshotId: "run-1:p4:walk-forward:1",
            runId: "run-1",
            createdAt: "2026-12-01T01:00:00.000Z",
            artifact: await artifact()
        };
        await persistP4ValidationArtifact(input);
        await expect(persistP4ValidationArtifact(input)).rejects.toThrow(/append-only|duplicate/i);
        expect(await store.listByRun("run-1")).toHaveLength(1);
    });

    it("rejects a P4 artifact whose retained input does not match inputHash", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const valid = await artifact();
        const tampered = {
            ...valid,
            input: { ...(valid.input as Record<string, unknown>), observations: ["tampered"] }
        } as P4ValidationArtifact<"p4_walk_forward_validation", { readonly score: number }>;
        await expect(persistP4ValidationArtifact({
            store,
            snapshotId: "run-1:p4:tampered-input:1",
            runId: "run-1",
            createdAt: "2026-12-01T01:00:00.000Z",
            artifact: tampered
        })).rejects.toThrow(/inputHash.*does not match/i);
        expect(await store.listByRun("run-1")).toHaveLength(0);
    });

    it("rejects an artifact with invalid provenance hashes before writing", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const validArtifact = await artifact();
        const invalid = {
            ...validArtifact,
            resultHash: HASH_A
        } as unknown as P4ValidationArtifact<"p4_walk_forward_validation", { readonly score: number }>;
        await expect(persistP4ValidationArtifact({
            store,
            snapshotId: "run-1:p4:invalid:1",
            runId: "run-1",
            createdAt: "2026-12-01T01:00:00.000Z",
            artifact: invalid
        })).rejects.toThrow(/resultHash.*does not match/i);
        expect(await store.listByRun("run-1")).toHaveLength(0);
    });
});
