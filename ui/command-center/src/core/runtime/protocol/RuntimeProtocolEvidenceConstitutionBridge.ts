/**
 * MysticOS Runtime Protocol Evidence Constitution Bridge
 *
 * MCK-029A.5.17
 *
 * Bridges Runtime Protocol evidence awareness
 * into Constitution Intelligence readable view.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - healing logic
 * - governance decision logic
 */


import type {
    RuntimeProtocolAwarenessPayload
} from "./RuntimeProtocolEvidenceAwarenessAdapter";


import {
    RuntimeProtocolEvidenceAwarenessAdapter
} from "./RuntimeProtocolEvidenceAwarenessAdapter";




export interface RuntimeProtocolConstitutionEvidenceView {


    /**
     * Number of observed evidence records
     */
    evidenceCount:
        number;



    /**
     * Latest observation signal
     */
    latestObservation?:
        string;



    /**
     * Protocol observation status
     */
    protocolStatus:
        string;

}




export class RuntimeProtocolEvidenceConstitutionBridge {


    private readonly adapter:
        RuntimeProtocolEvidenceAwarenessAdapter;



    constructor(
        adapter: RuntimeProtocolEvidenceAwarenessAdapter
    ) {

        this.adapter = adapter;

    }



    /**
     * Create Constitution readable evidence view.
     *
     * Read-only transformation only.
     */
    createView():
        RuntimeProtocolConstitutionEvidenceView {


        const payload:
            RuntimeProtocolAwarenessPayload =
                this.adapter.createPayload();



        return {

            evidenceCount:
                payload.evidenceCount,


            latestObservation:
                payload.healthSignal,


            protocolStatus:
                payload.evidenceCount > 0
                    ? "OBSERVED"
                    : "EMPTY"

        };

    }

}