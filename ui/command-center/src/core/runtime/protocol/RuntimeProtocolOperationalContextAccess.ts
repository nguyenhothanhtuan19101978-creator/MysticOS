/**
 * MysticOS Runtime Protocol Operational Context Access Layer
 *
 * MCK-029A.6.4
 *
 * Provides standardized read-only access
 * to Runtime Protocol operational context.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - healing logic
 * - governance decision logic
 * - intelligence analysis logic
 */


import {
    RuntimeProtocolOperationalContextRegistry
} from "./RuntimeProtocolOperationalContextRegistry";


import type {
    RuntimeProtocolOperationalContext
} from "./RuntimeProtocolOperationalContext";




export class RuntimeProtocolOperationalContextAccess {


    private readonly registry:
        RuntimeProtocolOperationalContextRegistry;



    constructor(
        registry: RuntimeProtocolOperationalContextRegistry
    ) {

        this.registry = registry;

    }



    /**
     * Retrieve operational context by key.
     *
     * Read-only access.
     */
    getContext(
        key: string
    ):
        RuntimeProtocolOperationalContext | undefined {


        const provider =
            this.registry.get(
                key
            );



        if (!provider) {

            return undefined;

        }



        return provider.getContext();

    }



    /**
     * Check context provider availability.
     */
    available(
        key: string
    ):
        boolean {

        return this.registry.has(
            key
        );

    }

}