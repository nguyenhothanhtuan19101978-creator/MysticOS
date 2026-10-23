/**
 * MysticOS Runtime Protocol Operational Intelligence Context Access
 *
 * MCK-029A.6.7
 *
 * Provides standardized read-only access
 * to operational intelligence contexts.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - reasoning logic
 * - decision logic
 * - mutation logic
 * - governance authority logic
 */


import {
    RuntimeProtocolOperationalIntelligenceContextRegistry
} from "./RuntimeProtocolOperationalIntelligenceContextRegistry";


import type {
    RuntimeProtocolIntelligenceContext
} from "./RuntimeProtocolOperationalContextIntelligenceAdapter";




export class RuntimeProtocolOperationalIntelligenceContextAccess {


    private readonly registry:
        RuntimeProtocolOperationalIntelligenceContextRegistry;



    constructor(
        registry: RuntimeProtocolOperationalIntelligenceContextRegistry
    ) {

        this.registry = registry;

    }



    /**
     * Retrieve intelligence context.
     *
     * Read-only access.
     */
    getContext(
        key: string,
        contextKey: string
    ):
        RuntimeProtocolIntelligenceContext | undefined {


        const adapter =
            this.registry.get(
                key
            );



        if (!adapter) {

            return undefined;

        }



        return adapter.createContext(
            contextKey
        );

    }



    /**
     * Check adapter availability.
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