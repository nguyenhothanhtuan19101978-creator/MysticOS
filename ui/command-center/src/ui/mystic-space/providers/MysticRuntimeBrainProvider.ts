import {
    runtimeService
} from "../../../core/services";

export interface MysticRuntimeBrainState {
    status: string;
    health: string;
    lifecycle: string;
    services: number;
    worlds: number;
    currentWorld: string | null;
}

export function getMysticRuntimeBrain(): MysticRuntimeBrainState {
    const runtime = runtimeService.getRuntime();
    const kernelState = runtimeService.getKernelState();

    if (!runtime) {
        return {
            status: "OFFLINE",
            health: "UNAVAILABLE",
            lifecycle: "STOPPED",
            services: 0,
            worlds: 0,
            currentWorld: null
        };
    }

    const worldService = runtime.getWorldService();

    const worlds =
        worldService?.listWorlds?.() ?? [];

    const currentWorld =
        worldService?.getCurrentWorld?.() ?? null;

    return {
        status: kernelState.online ? "ONLINE" : "OFFLINE",
        health: kernelState.health,
        lifecycle: kernelState.lifecycle,
        services: kernelState.services.length,
        worlds: worlds.length,
        currentWorld:
            currentWorld?.id ??
            currentWorld?.name ??
            null
    };
}