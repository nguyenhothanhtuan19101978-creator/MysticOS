// src/core/runtime/RuntimeTypes.ts

import type {
    RuntimeDescriptor
} from "./RuntimeDescriptor";


/**
 * Runtime contract
 *
 * Shared between Registry
 * and Dependency Graph.
 */
export interface RuntimeInstance {

    readonly descriptor: RuntimeDescriptor;


    initialize(): Promise<void>;


    start(): Promise<void>;


    stop(): Promise<void>;

}