/**
 * MysticOS Runtime Protocol Operational Context Provider
 *
 * MCK-029A.6.2
 *
 * Provides read-only operational context
 * from Runtime Protocol evidence integration.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - healing logic
 * - governance decision logic
 */


import {
    RuntimeProtocolEvidenceIntegrationContract
} from "./RuntimeProtocolEvidenceIntegrationContract";


import {
    RuntimeProtocolOperationalContextBuilder
} from "./RuntimeProtocolOperationalContext";


import type {
    RuntimeProtocolOperationalContext
} from "./RuntimeProtocolOperationalContext";




export class RuntimeProtocolOperationalContextProvider {


    private readonly contract:
        RuntimeProtocolEvidenceIntegrationContract;



    constructor(
        contract: RuntimeProtocolEvidenceIntegrationContract
    ) {

        this.contract = contract;

    }



    /**
     * Get current operational context.
     *
     * Read-only projection.
     */
    getContext():
        RuntimeProtocolOperationalContext {


        const snapshot =
            this.contract.snapshot();



        return RuntimeProtocolOperationalContextBuilder
            .fromEvidenceSnapshot(
                snapshot
            );

    }

}
