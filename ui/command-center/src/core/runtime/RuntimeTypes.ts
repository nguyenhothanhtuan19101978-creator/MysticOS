// src/core/runtime/RuntimeTypes.ts


import type {
    RuntimeDescriptor
} from "./RuntimeDescriptor";





/**
 * Runtime Instance Contract
 *
 * Defines lifecycle capabilities
 * of every MysticOS Runtime.
 */
export interface RuntimeInstance {


    /**
     * Runtime metadata
     */
    readonly descriptor: RuntimeDescriptor;





    /**
     * Prepare resources
     */
    initialize(): Promise<void>;





    /**
     * Start runtime execution
     */
    start(): Promise<void>;





    /**
     * Stop runtime execution
     */
    stop(): Promise<void>;





    /**
     * Release runtime resources
     *
     * MCK-002.1.7.1
     *
     * Examples:
     * - remove listeners
     * - close connections
     * - release memory
     * - cleanup workers
     */
    dispose(): Promise<void>;

}
