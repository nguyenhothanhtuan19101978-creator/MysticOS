// src/core/runtime/RuntimeRegistry.ts

import type { RuntimeDescriptor } from "./RuntimeDescriptor";

/**
 * Base Runtime contract.
 *
 * All runtimes managed by RuntimeRegistry
 * must implement this interface.
 */
export interface RuntimeInstance {

    readonly descriptor: RuntimeDescriptor;

    initialize(): Promise<void>;

    start(): Promise<void>;

    stop(): Promise<void>;
}

/**
 * Runtime Registry
 *
 * Central registry responsible for
 * runtime discovery and lifecycle management.
 */
export class RuntimeRegistry {

    private readonly runtimes =
        new Map<string, RuntimeInstance>();

    /**
     * Register a runtime.
     */
    register(
        runtime: RuntimeInstance
    ): void {

        const id =
            runtime.descriptor.id;

        if (this.runtimes.has(id)) {

            throw new Error(
                `Runtime '${id}' already registered.`
            );
        }

        this.runtimes.set(
            id,
            runtime
        );
    }

    /**
     * Get runtime by id.
     */
    get(
        id: string
    ): RuntimeInstance | undefined {

        return this.runtimes.get(id);
    }

    /**
     * Check runtime existence.
     */
    has(
        id: string
    ): boolean {

        return this.runtimes.has(id);
    }

    /**
     * List all runtimes.
     */
    list(): RuntimeInstance[] {

        return Array.from(
            this.runtimes.values()
        );
    }

    /**
     * Remove runtime.
     */
    unregister(
        id: string
    ): boolean {

        return this.runtimes.delete(id);
    }

    /**
     * Total runtime count.
     */
    count(): number {

        return this.runtimes.size;
    }

    /**
     * Remove everything.
     */
    clear(): void {

        this.runtimes.clear();
    }
}