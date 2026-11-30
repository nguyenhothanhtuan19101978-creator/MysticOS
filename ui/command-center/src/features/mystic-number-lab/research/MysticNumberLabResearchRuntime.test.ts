import { afterEach, describe, expect, it, vi } from "vitest";
import {
    createMysticNumberLabResearchRuntime,
    type MysticNumberLabResearchRuntime
} from "./MysticNumberLabResearchRuntime";
import {
    createDeterministicPipelineProvenance,
    createDeterministicSeedSpec
} from "./DeterministicResearch";

const indexedDBOpen = vi.fn();
const datasetHash = "sha256:" + "a".repeat(64);

function createRuntime(): MysticNumberLabResearchRuntime {
    vi.stubGlobal("indexedDB", { open: indexedDBOpen } as unknown as IDBFactory);
    return createMysticNumberLabResearchRuntime();
}

function stubSha256(): void {
    vi.stubGlobal("crypto", {
        subtle: {
            digest: vi.fn(async () => new Uint8Array(32).buffer)
        }
    } as unknown as Crypto);
}

async function deterministicProvenance() {
    const roles = [
        "buildContext",
        "runP3Measurements",
        "runNullValidation",
        "runWalkForwardValidation",
        "runConformalValidation"
    ];
    return createDeterministicPipelineProvenance({
        pipelineVersion: "p5.8.3",
        datasetConsensusHash: datasetHash,
        adapters: roles.map(roleId => ({
            adapterId: roleId,
            roleId,
            algorithmId: roleId + ".algorithm",
            algorithmVersion: "1.0.0",
            implementationHash: "sha256:" + "a".repeat(64),
            datasetConsensusHash: datasetHash,
            configHash: "sha256:" + "b".repeat(64),
            seedSpec: createDeterministicSeedSpec({
                rootSeed: "runtime-test-root",
                roleStreamKey: "role:" + roleId
            })
        }))
    });
}

afterEach(() => {
    vi.unstubAllGlobals();
    indexedDBOpen.mockReset();
});

describe("MysticNumberLabResearchRuntime", () => {
    it("constructs without opening IndexedDB until an operation is requested", () => {
        const runtime = createRuntime();
        expect(indexedDBOpen).not.toHaveBeenCalled();
        runtime.close();
        expect(indexedDBOpen).not.toHaveBeenCalled();
    });

    it("fails fast for every public read API after close", async () => {
        const runtime = createRuntime();
        runtime.close();

        await expect(runtime.getRun("run-closed")).rejects.toThrow("runtime is closed");
        await expect(runtime.listRuns()).rejects.toThrow("runtime is closed");
        await expect(runtime.listRunsPage()).rejects.toThrow("runtime is closed");
        await expect(runtime.listSnapshots("run-closed")).rejects.toThrow("runtime is closed");
        expect(indexedDBOpen).not.toHaveBeenCalled();
    });

    it("rejects malformed cursor pagination before opening IndexedDB", async () => {
        const runtime = createRuntime();
        await expect(runtime.listRunsPage({
            after: { createdAt: "not-a-canonical-timestamp", runId: "cursor-run" }
        })).rejects.toThrow(/canonical createdAt timestamp/i);
        await expect(runtime.listRunsPage({ limit: 0 })).rejects.toThrow(/limit 1..500/i);
        expect(indexedDBOpen).not.toHaveBeenCalled();
        runtime.close();
    });

    it("does not close while execute is in flight, including during async manifest hashing", async () => {
        stubSha256();
        const runtime = createRuntime();
        const deterministic = await deterministicProvenance();
        const adapters = [
            { adapterId: "buildContext", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runP3Measurements", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runNullValidation", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runWalkForwardValidation", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runConformalValidation", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" }
        ];
        const adapterManifestHash = "sha256:" + "0".repeat(64);
        const execution = runtime.execute({
            configuration: { pipelineVersion: "p5.8.3", adapters, adapterManifestHash, deterministicProvenance: deterministic }
        } as never, { contentHash: datasetHash } as never, {} as never);
        expect(() => runtime.close()).toThrow(/execution\(s\) are active/i);
        await expect(execution).rejects.toThrow();
        expect(() => runtime.close()).not.toThrow();
        expect(indexedDBOpen).not.toHaveBeenCalled();
    });

    it("requires pipeline version and adapter provenance before opening durable storage", async () => {
        const runtime = createRuntime();
        await expect(runtime.execute(
            { configuration: {} } as never,
            {} as never,
            {} as never
        )).rejects.toThrow(/pipelineVersion.*adapter provenance/i);
        expect(indexedDBOpen).not.toHaveBeenCalled();
        runtime.close();
    });

    it("rejects an adapter manifest whose content hash does not match", async () => {
        stubSha256();
        const runtime = createRuntime();
        const deterministic = await deterministicProvenance();
        const adapters = [
            { adapterId: "buildContext", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runP3Measurements", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runNullValidation", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runWalkForwardValidation", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runConformalValidation", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" }
        ];
        await expect(runtime.execute({
            configuration: {
                pipelineVersion: "p5.8.3",
                adapterManifestHash: "sha256:" + "f".repeat(64),
                adapters,
                deterministicProvenance: deterministic
            }
        } as never, {} as never, {} as never)).rejects.toThrow(/manifest hash does not match/i);
        expect(indexedDBOpen).not.toHaveBeenCalled();
        runtime.close();
    });
    it("rejects a deterministic pipeline request hash that no longer matches its adapter provenance", async () => {
        stubSha256();
        const runtime = createRuntime();
        const deterministic = await deterministicProvenance();
        const adapters = [
            { adapterId: "buildContext", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runP3Measurements", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runNullValidation", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runWalkForwardValidation", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runConformalValidation", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" }
        ];
        const tampered = {
            ...deterministic,
            pipelineRequestHash: "sha256:" + "f".repeat(64)
        };
        await expect(runtime.execute({
            configuration: {
                pipelineVersion: "p5.8.3",
                adapterManifestHash: "sha256:" + "0".repeat(64),
                adapters,
                deterministicProvenance: tampered
            }
        } as never, { contentHash: datasetHash } as never, {} as never))
            .rejects.toThrow(/pipeline request hash does not match/i);
        expect(indexedDBOpen).not.toHaveBeenCalled();
        runtime.close();
    });

    it("rejects disagreement between deterministic and legacy manifest implementation hashes", async () => {
        stubSha256();
        const runtime = createRuntime();
        const deterministic = await deterministicProvenance();
        const adapters = [
            { adapterId: "buildContext", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runP3Measurements", adapterVersion: "1", implementationHash: "sha256:" + "b".repeat(64), sourceRevision: "git:b" },
            { adapterId: "runNullValidation", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runWalkForwardValidation", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" },
            { adapterId: "runConformalValidation", adapterVersion: "1", implementationHash: "sha256:" + "a".repeat(64), sourceRevision: "git:a" }
        ];
        await expect(runtime.execute({
            configuration: {
                pipelineVersion: "p5.8.3",
                adapterManifestHash: "sha256:" + "0".repeat(64),
                adapters,
                deterministicProvenance: deterministic
            }
        } as never, { contentHash: datasetHash } as never, {} as never))
            .rejects.toThrow(/implementation hash must match the adapter manifest/i);
        expect(indexedDBOpen).not.toHaveBeenCalled();
        runtime.close();
    });

});
