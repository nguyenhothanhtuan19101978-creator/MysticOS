/**
 * MysticOS Runtime Protocol Operational Context Registry
 *
 * MCK-029A.6.3
 *
 * Registry for operational context providers.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation of runtime state
 * - healing logic
 * - governance decision logic
 * - intelligence analysis logic
 */


import {
    RuntimeProtocolOperationalContextProvider
} from "./RuntimeProtocolOperationalContextProvider";




export class RuntimeProtocolOperationalContextRegistry {


    private readonly providers:
        Map<string, RuntimeProtocolOperationalContextProvider>;



    constructor() {

        this.providers =
            new Map<string, RuntimeProtocolOperationalContextProvider>();

    }



    /**
     * Register operational context provider.
     */
    register(
        key: string,
        provider: RuntimeProtocolOperationalContextProvider
    ):
        void {

        this.providers.set(
            key,
            provider
        );

    }



    /**
     * Retrieve operational context provider.
     */
    get(
        key: string
    ):
        RuntimeProtocolOperationalContextProvider | undefined {

        return this.providers.get(
            key
        );

    }



    /**
     * Check provider availability.
     */
    has(
        key: string
    ):
        boolean {

        return this.providers.has(
            key
        );

    }



    /**
     * Return registered provider keys.
     */
    keys():
        string[] {

        return Array.from(
            this.providers.keys()
        );

    }

}