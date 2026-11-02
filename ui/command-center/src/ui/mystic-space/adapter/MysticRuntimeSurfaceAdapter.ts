import type {
    MysticRuntimeBinding
} from "../binding/MysticSpatialBindingContract";

export interface MysticRuntimeSurface {
    status: string;
    health: string;
    lifecycle: string;
    services: number;
}

export function adaptRuntimeSurface(
    runtime: MysticRuntimeBinding
): MysticRuntimeSurface {
    return {
        status: runtime.status,
        health: runtime.health,
        lifecycle: runtime.lifecycle,
        services: runtime.services
    };
}
