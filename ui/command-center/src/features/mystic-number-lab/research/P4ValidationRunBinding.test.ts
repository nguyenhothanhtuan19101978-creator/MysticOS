import { describe, expect, it } from "vitest";
import { P4ValidationAdapterRegistry } from "./P4ValidationAdapterRegistry";
import { verifyP4ValidationRunBinding } from "./P4ValidationRunBinding";
import type { ExperimentRunConfiguration } from "./ExperimentRunContracts";

const HASH = "sha256:" + "a".repeat(64);

function setup() {
    const registry = new P4ValidationAdapterRegistry();
    registry.register({
        adapterId: "p4-walk-forward",
        adapterVersion: "1.0.0",
        stage: "p4_walk_forward_validation",
        implementationHash: HASH,
        sourceRevision: "revision-1"
    });
    return registry;
}

async function configuration(registry: P4ValidationAdapterRegistry): Promise<ExperimentRunConfiguration> {
    return {
        window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 20 },
        methods: [{ methodId: "csi-v1", methodVersion: "1.0.0" }],
        nullModels: [],
        hypothesis: { hypothesisId: "h-1", hypothesisVersion: "1.0.0" },
        adapterManifestHash: await registry.manifestHash(),
        adapters: [{
            adapterId: "p4-walk-forward",
            adapterVersion: "1.0.0",
            implementationHash: HASH,
            sourceRevision: "revision-1"
        }]
    };
}

describe("verifyP4ValidationRunBinding", () => {
    it("binds the run config to the exact registered P4 manifest and implementation", async () => {
        const registry = setup();
        const binding = await verifyP4ValidationRunBinding(await configuration(registry), registry);
        expect(binding.manifestHash).toBe(await registry.manifestHash());
        expect(binding.adapters).toEqual([{
            adapterId: "p4-walk-forward",
            adapterVersion: "1.0.0",
            stage: "p4_walk_forward_validation",
            implementationHash: HASH,
            sourceRevision: "revision-1"
        }]);
        expect(Object.isFrozen(binding.adapters)).toBe(true);
    });

    it("fails closed when the run manifest hash is missing or stale", async () => {
        const registry = setup();
        const config = await configuration(registry);
        await expect(verifyP4ValidationRunBinding({
            ...config,
            adapterManifestHash: undefined
        }, registry)).rejects.toThrow(/adapterManifestHash/i);
        await expect(verifyP4ValidationRunBinding({
            ...config,
            adapterManifestHash: "sha256:" + "b".repeat(64)
        }, registry)).rejects.toThrow(/does not match/i);
    });

    it("rejects missing or drifted adapter version, implementation hash and source revision", async () => {
        const registry = setup();
        const config = await configuration(registry);
        for (const changed of [
            { adapterVersion: "2.0.0" },
            { implementationHash: "sha256:" + "b".repeat(64) },
            { sourceRevision: "revision-2" }
        ]) {
            await expect(verifyP4ValidationRunBinding({
                ...config,
                adapters: [{ ...config.adapters![0]!, ...changed }]
            }, registry)).rejects.toThrow(/does not match registered P4 adapter/i);
        }
    });

    it("requires a non-empty registry and declared adapter provenance", async () => {
        await expect(verifyP4ValidationRunBinding({
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 20 },
            methods: [{ methodId: "m", methodVersion: "1" }],
            nullModels: [],
            hypothesis: { hypothesisId: "h", hypothesisVersion: "1" }
        }, new P4ValidationAdapterRegistry())).rejects.toThrow(/at least one/i);
        const registry = setup();
        await expect(verifyP4ValidationRunBinding({
            ...await configuration(registry),
            adapters: undefined
        }, registry)).rejects.toThrow(/must declare adapter provenance/i);
    });
});
