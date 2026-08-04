/**
 * MysticOS Runtime Protocol Evidence Factory
 *
 * MCK-029A.5.12
 *
 * Creates immutable evidence records
 * from Runtime Protocol state.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - healing logic
 * - governance decision logic
 */


import type {
    RuntimeProtocolState
} from "./RuntimeProtocolState";


import type {
    RuntimeProtocolEvidence
} from "./RuntimeProtocolEvidence";




export class RuntimeProtocolEvidenceFactory {


    /**
     * Create evidence from protocol state.
     *
     * Evidence generation is observational only.
     */
    static create(
        state: RuntimeProtocolState,
        operationId: string
    ): RuntimeProtocolEvidence {


        return {

            id:
                `runtime-protocol-evidence-${Date.now()}`,

            operationId,

            state,

            timestamp:
                Date.now(),

            source:
                "RuntimeProtocol"

        };

    }

}