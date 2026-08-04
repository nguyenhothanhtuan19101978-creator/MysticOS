/**
 * MysticOS Runtime Protocol Operational Intelligence Context Registry
 *
 * MCK-029A.6.6
 *
 * Registry for operational intelligence context adapters.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - reasoning logic
 * - decision logic
 * - mutation logic
 * - governance authority logic
 */


import {
    RuntimeProtocolOperationalContextIntelligenceAdapter
} from "./RuntimeProtocolOperationalContextIntelligenceAdapter";




export class RuntimeProtocolOperationalIntelligenceContextRegistry {


    private readonly adapters:
        Map<
            string,
            RuntimeProtocolOperationalContextIntelligenceAdapter
        >;



    constructor() {

        this.adapters =
            new Map<
                string,
                RuntimeProtocolOperationalContextIntelligenceAdapter
            >();

    }



    /**
     * Register intelligence context adapter.
     */
    register(
        key: string,
        adapter: RuntimeProtocolOperationalContextIntelligenceAdapter
    ):
        void {

        this.adapters.set(
            key,
            adapter
        );

    }



    /**
     * Retrieve adapter.
     */
    get(
        key: string
    ):
        RuntimeProtocolOperationalContextIntelligenceAdapter | undefined {

        return this.adapters.get(
            key
        );

    }



    /**
     * Check adapter availability.
     */
    has(
        key: string
    ):
        boolean {

        return this.adapters.has(
            key
        );

    }



    /**
     * List registered adapter keys.
     */
    keys():
        string[] {

        return Array.from(
            this.adapters.keys()
        );

    }

}