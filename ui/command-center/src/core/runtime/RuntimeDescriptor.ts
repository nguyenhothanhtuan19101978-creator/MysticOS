// src/core/runtime/RuntimeDescriptor.ts

/**
 * Runtime lifecycle state.
 */
export type RuntimeState =
    | "CREATED"
    | "INITIALIZED"
    | "RUNNING"
    | "STOPPED"
    | "ERROR";

/**
 * Runtime metadata used by RuntimeRegistry.
 */
export interface RuntimeDescriptor {

    /**
     * Unique runtime id.
     */
    id: string;

    /**
     * Human readable runtime name.
     */
    name: string;

    /**
     * Semantic version.
     */
    version: string;

    /**
     * Runtime dependencies.
     *
     * Runtime ids.
     */
    dependencies: string[];

    /**
     * Startup priority.
     *
     * Smaller value starts first.
     */
    priority: number;

    /**
     * Automatically start.
     */
    autoStart: boolean;

    /**
     * Runtime enabled.
     */
    enabled: boolean;

    /**
     * Current lifecycle state.
     */
    state: RuntimeState;

    /**
     * Optional description.
     */
    description?: string;

    /**
     * Extra metadata.
     */
    metadata?: Record<string, unknown>;
}
