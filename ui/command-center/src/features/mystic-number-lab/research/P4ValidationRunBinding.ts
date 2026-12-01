import type { ExperimentRunConfiguration } from "./ExperimentRunContracts";
import type { P4ValidationAdapterRegistry } from "./P4ValidationAdapterRegistry";

export interface VerifiedP4ValidationRunBinding {
    readonly manifestHash: string;
    readonly adapters: readonly {
        readonly adapterId: string;
        readonly adapterVersion: string;
        readonly stage: string;
        readonly implementationHash: string;
        readonly sourceRevision: string;
    }[];
}

/**
 * Bind the immutable run configuration to the exact P4 registry manifest.
 * This is an opt-in coordinator gate: no registry means no P4 registry claim.
 */
export async function verifyP4ValidationRunBinding(
    configuration: ExperimentRunConfiguration,
    registry: P4ValidationAdapterRegistry
): Promise<VerifiedP4ValidationRunBinding> {
    const registered = registry.list();
    if (registered.length === 0) {
        throw new Error("P4 validation registry must contain at least one registered adapter.");
    }
    const manifestHash = await registry.manifestHash();
    if (!configuration.adapterManifestHash ||
        configuration.adapterManifestHash.toLowerCase() !== manifestHash.toLowerCase()) {
        throw new Error("Run adapterManifestHash does not match the registered P4 adapter manifest.");
    }
    if (!configuration.adapters || configuration.adapters.length === 0) {
        throw new Error("Run configuration must declare adapter provenance for the P4 registry binding.");
    }

    const declaredById = new Map(configuration.adapters.map(adapter => [adapter.adapterId, adapter] as const));
    for (const descriptor of registered) {
        const resolved = registry.resolve({
            adapterId: descriptor.adapterId,
            adapterVersion: descriptor.adapterVersion,
            stage: descriptor.stage
        });
        const declared = declaredById.get(descriptor.adapterId);
        if (!declared ||
            declared.adapterVersion !== resolved.adapterVersion ||
            declared.implementationHash.toLowerCase() !== resolved.implementationHash.toLowerCase() ||
            declared.sourceRevision !== resolved.sourceRevision) {
            throw new Error("Run adapter provenance does not match registered P4 adapter " + descriptor.adapterId + ".");
        }
    }
    return Object.freeze({
        manifestHash,
        adapters: Object.freeze(registered.map(descriptor => Object.freeze({
            adapterId: descriptor.adapterId,
            adapterVersion: descriptor.adapterVersion,
            stage: descriptor.stage,
            implementationHash: descriptor.implementationHash,
            sourceRevision: descriptor.sourceRevision
        })))
    });
}
