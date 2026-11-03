import type {
    MysticRuntimeBrainState
} from "../providers/MysticRuntimeBrainProvider";

export interface MysticRuntimeSurface {
    status: string;
    health: string;
    lifecycle: string;
    services: number;
}

export function adaptRuntimeSurface(
    runtime: MysticRuntimeBrainState
): MysticRuntimeSurface {
    return {
        status: runtime.status,
        health: runtime.health,
        lifecycle: runtime.lifecycle,
        services: runtime.services
    };
}