import { describe, expect, it, vi } from "vitest";

import {
    createMysticOSApplicationShutdown,
} from "../MysticOSApplicationShutdown";

describe("MysticOSApplicationShutdown", () => {
    it("waits for initialization, deactivates Genesis, then shuts down Kernel", async () => {
        const calls: string[] = [];
        const shutdown = createMysticOSApplicationShutdown({
            waitForInitialization: vi.fn(async () => {
                calls.push("initialization");
            }),
            deactivateGenesis: vi.fn(async () => {
                calls.push("genesis");
            }),
            shutdownKernel: vi.fn(async () => {
                calls.push("kernel");
            }),
        });

        await shutdown();

        expect(calls).toEqual(["initialization", "genesis", "kernel"]);
    });

    it("shares one in-flight shutdown across concurrent callers", async () => {
        let releaseInitialization!: () => void;
        const waitForInitialization = vi.fn(
            () =>
                new Promise<void>((resolve) => {
                    releaseInitialization = resolve;
                }),
        );
        const deactivateGenesis = vi.fn(async () => {});
        const shutdownKernel = vi.fn(async () => {});

        const shutdown = createMysticOSApplicationShutdown({
            waitForInitialization,
            deactivateGenesis,
            shutdownKernel,
        });

        const first = shutdown();
        const second = shutdown();

        expect(first).toBe(second);
        expect(waitForInitialization).toHaveBeenCalledTimes(1);

        releaseInitialization();
        await Promise.all([first, second]);

        expect(deactivateGenesis).toHaveBeenCalledTimes(1);
        expect(shutdownKernel).toHaveBeenCalledTimes(1);
    });

    it("attempts Kernel shutdown when Genesis deactivation fails and preserves the first error", async () => {
        const genesisError = new Error("Genesis drain failed");
        const shutdownKernel = vi.fn(async () => {});
        const shutdown = createMysticOSApplicationShutdown({
            waitForInitialization: vi.fn(async () => {}),
            deactivateGenesis: vi.fn(async () => {
                throw genesisError;
            }),
            shutdownKernel,
        });

        await expect(shutdown()).rejects.toBe(genesisError);
        expect(shutdownKernel).toHaveBeenCalledTimes(1);
    });

    it("continues cleanup after initialization has failed", async () => {
        const initializationError = new Error("bootstrap failed");
        const calls: string[] = [];
        const shutdown = createMysticOSApplicationShutdown({
            waitForInitialization: vi.fn(async () => {
                throw initializationError;
            }),
            deactivateGenesis: vi.fn(async () => {
                calls.push("genesis");
            }),
            shutdownKernel: vi.fn(async () => {
                calls.push("kernel");
            }),
        });

        await expect(shutdown()).rejects.toBe(initializationError);
        expect(calls).toEqual(["genesis", "kernel"]);
    });
});
