import { describe, expect, it } from "vitest";
import {
    canonicalizeResearchValue,
    computeAdapterVersionHash,
    computePipelineRequestHash,
    createDeterministicPipelineProvenance,
    createAdapterProvenance,
    createDeterministicPrng,
    createDeterministicSeedSpec,
    verifyDeterministicPipelineProvenance,
    deriveRoleSeedUint32,
    deriveSurrogateSeedSpec
} from "./DeterministicResearch";

const hashA = "sha256:" + "a".repeat(64);
const hashB = "sha256:" + "b".repeat(64);

describe("deterministic research provenance", () => {
    it("derives stable, role-isolated 32-bit seeds", () => {
        const hmm = deriveRoleSeedUint32("experiment-seed", "role:hmm");
        const nullModel = deriveRoleSeedUint32("experiment-seed", "role:null_model");

        expect(hmm).toBe(deriveRoleSeedUint32("experiment-seed", "role:hmm"));
        expect(hmm).not.toBe(nullModel);
        expect(hmm).toBeGreaterThanOrEqual(0);
        expect(hmm).toBeLessThanOrEqual(0xffff_ffff);
    });

    it("creates deterministic independent surrogate sub-streams", () => {
        const first = deriveSurrogateSeedSpec("root-001", 0);
        const second = deriveSurrogateSeedSpec("root-001", 1);
        expect(first.derivedSeedUint32).toBe(deriveRoleSeedUint32(
            "root-001", "role:null_model:surrogate:0"
        ));
        expect(first.derivedSeedUint32).not.toBe(second.derivedSeedUint32);
    });

    it("produces reproducible Mulberry32 and SFC32 sequences", () => {
        for (const algorithm of ["mulberry32", "sfc32"] as const) {
            const spec = createDeterministicSeedSpec({
                rootSeed: "same-root",
                roleStreamKey: "role:hmm",
                prngAlgorithm: algorithm
            });
            const first = createDeterministicPrng(spec);
            const second = createDeterministicPrng(spec);
            expect(Array.from({ length: 8 }, first)).toEqual(
                Array.from({ length: 8 }, second)
            );
        }
    });

    it("rejects unknown PRNG identifiers instead of silently selecting SFC32", () => {
        expect(() => createDeterministicPrng({
            derivedSeedUint32: 7,
            prngAlgorithm: "typo"
        } as unknown as Parameters<typeof createDeterministicPrng>[0]))
            .toThrow(/unsupported deterministic PRNG algorithm/i);
        expect(() => createDeterministicPrng(null as unknown as Parameters<typeof createDeterministicPrng>[0]))
            .toThrow(/seed specification is required/i);
    });

    it("does not depend on Math.random for deterministic PRNG streams", () => {
        const originalRandom = Math.random;
        Math.random = () => { throw new Error("Non-deterministic RNG forbidden"); };
        try {
            const spec = createDeterministicSeedSpec({
                rootSeed: "zero-random-root",
                roleStreamKey: "role:null_model"
            });
            const random = createDeterministicPrng(spec);
            expect(Array.from({ length: 16 }, random).every(value =>
                Number.isFinite(value) && value >= 0 && value < 1
            )).toBe(true);
        } finally {
            Math.random = originalRandom;
        }
    });

    it("canonicalizes keys and removes undefined object properties", () => {
        expect(canonicalizeResearchValue({
            z: 1,
            omitted: undefined,
            a: { y: true, x: 2 }
        })).toEqual({ a: { x: 2, y: true }, z: 1 });
    });

    it("rejects non-finite numbers, undefined array entries and cycles", () => {
        expect(() => canonicalizeResearchValue({ value: Number.NaN })).toThrow(/NaN or Infinity/);
        expect(() => canonicalizeResearchValue([undefined])).toThrow(/must not be undefined/);
        const circular: Record<string, unknown> = {};
        circular.self = circular;
        expect(() => canonicalizeResearchValue(circular)).toThrow(/circular references/);
    });

    it("changes adapter version hash when algorithm, config or seed provenance changes", async () => {
        const base = {
            adapterId: "mystic.adapter.hmm",
            algorithmId: "gaussian_hmm_baum_welch",
            algorithmVersion: "1.0.0",
            implementationHash: hashA,
            configHash: hashB,
            seedSpec: createDeterministicSeedSpec({
                rootSeed: "root-001",
                roleStreamKey: "role:hmm"
            })
        };
        const original = await computeAdapterVersionHash(base);
        expect(await computeAdapterVersionHash({ ...base, algorithmVersion: "1.0.1" })).not.toBe(original);
        expect(await computeAdapterVersionHash({ ...base, configHash: hashA })).not.toBe(original);
        expect(await computeAdapterVersionHash({
            ...base,
            seedSpec: createDeterministicSeedSpec({
                rootSeed: "root-002",
                roleStreamKey: "role:hmm"
            })
        })).not.toBe(original);
    });

    it("hashes the whole pipeline with dataset identity and role-keyed adapter hashes", async () => {
        const input = {
            pipelineVersion: "p5.8.3",
            datasetConsensusHash: hashA,
            adapterVersionHashes: {
                hmm: hashB,
                null_model: hashA
            }
        };
        const original = await computePipelineRequestHash(input);
        expect(await computePipelineRequestHash({
            ...input,
            datasetConsensusHash: hashB
        })).not.toBe(original);
        expect(await computePipelineRequestHash({
            ...input,
            adapterVersionHashes: { ...input.adapterVersionHashes, hmm: hashA }
        })).not.toBe(original);
        expect(await computePipelineRequestHash({
            ...input,
            adapterVersionHashes: { null_model: hashA, hmm: hashB }
        })).toBe(original);
    });

    it("creates detached immutable provenance and verifies its derived seed", async () => {
        const provenance = await createAdapterProvenance({
            adapterId: "mystic.adapter.null_model",
            roleId: "runNullValidation",
            algorithmId: "block_bootstrap_null",
            algorithmVersion: "1.0.0",
            implementationHash: hashA,
            datasetConsensusHash: hashB,
            configHash: hashA,
            seedSpec: createDeterministicSeedSpec({
                rootSeed: "root-001",
                roleStreamKey: "role:null_model",
                sampleCount: 1000
            })
        });
        expect(Object.isFrozen(provenance)).toBe(true);
        expect(Object.isFrozen(provenance.seedSpec)).toBe(true);
        expect(provenance.seedSpec.sampleCount).toBe(1000);
        await expect(createAdapterProvenance({
            ...provenance,
            seedSpec: { ...provenance.seedSpec, derivedSeedUint32: 0 }
        })).rejects.toThrow(/does not match/);
    });
    it("creates and verifies an immutable role-keyed pipeline provenance envelope", async () => {
        const roles = [
            "buildContext",
            "runP3Measurements",
            "runNullValidation",
            "runWalkForwardValidation",
            "runConformalValidation"
        ];
        const adapters = roles.map(roleId => ({
            adapterId: roleId,
            roleId,
            algorithmId: roleId + ".algorithm",
            algorithmVersion: "1.0.0",
            implementationHash: hashA,
            datasetConsensusHash: hashB,
            configHash: hashA,
            seedSpec: createDeterministicSeedSpec({
                rootSeed: "pipeline-root",
                roleStreamKey: "role:" + roleId
            })
        }));
        const provenance = await createDeterministicPipelineProvenance({
            pipelineVersion: "p5.8.3",
            datasetConsensusHash: hashB,
            adapters
        });
        expect(provenance.adapters.map(adapter => adapter.roleId)).toEqual([...roles].sort());
        expect(Object.isFrozen(provenance)).toBe(true);
        expect(Object.isFrozen(provenance.adapters)).toBe(true);
        const verified = await verifyDeterministicPipelineProvenance({
            pipelineVersion: "p5.8.3",
            datasetConsensusHash: hashB,
            provenance
        });
        expect(verified.pipelineRequestHash).toBe(provenance.pipelineRequestHash);
        await expect(verifyDeterministicPipelineProvenance({
            pipelineVersion: "p5.8.4",
            datasetConsensusHash: hashB,
            provenance
        })).rejects.toThrow(/request hash does not match/i);
        await expect(createDeterministicPipelineProvenance({
            pipelineVersion: "p5.8.3",
            datasetConsensusHash: hashB,
            adapters: [adapters[0], adapters[0]]
        })).rejects.toThrow(/duplicate.*roleId/i);
        await expect(createDeterministicPipelineProvenance({
            pipelineVersion: "p5.8.3",
            datasetConsensusHash: hashB,
            adapters: [
                adapters[0],
                {
                    ...adapters[1],
                    seedSpec: createDeterministicSeedSpec({
                        rootSeed: "pipeline-root",
                        roleStreamKey: "role:" + roles[0]
                    })
                }
            ]
        })).rejects.toThrow(/role stream keys must be unique/i);
    });

    it("rejects deterministic adapter provenance bound to another consensus dataset", async () => {
        await expect(createDeterministicPipelineProvenance({
            pipelineVersion: "p5.8.3",
            datasetConsensusHash: hashB,
            adapters: [{
                adapterId: "hmm",
                roleId: "runP3Measurements",
                algorithmId: "categorical-hmm",
                algorithmVersion: "2",
                implementationHash: hashA,
                datasetConsensusHash: hashA,
                configHash: hashA,
                seedSpec: createDeterministicSeedSpec({
                    rootSeed: "root",
                    roleStreamKey: "role:hmm"
                })
            }]
        })).rejects.toThrow(/must reference the pipeline consensus dataset hash/i);
    });

});
