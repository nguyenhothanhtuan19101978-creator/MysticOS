/**
 * MysticOS Runtime Protocol Evidence Awareness Adapter
 *
 * MCK-029A.5.16
 *
 * Converts Runtime Protocol evidence snapshots
 * into awareness-readable payloads.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - healing logic
 * - governance decision logic
 */


import type {
    RuntimeProtocolEvidenceSnapshot
} from "./RuntimeProtocolEvidenceSurface";


import {
    RuntimeProtocolEvidenceSurface
} from "./RuntimeProtocolEvidenceSurface";




export interface RuntimeProtocolAwarenessPayload {


    /**
     * Total evidence observed
     */
    evidenceCount:
        number;



    /**
     * Latest evidence timestamp
     */
    latestTimestamp?:
        number;



    /**
     * Observation signal
     */
    healthSignal:
        string;

}




export class RuntimeProtocolEvidenceAwarenessAdapter {


    private readonly surface:
        RuntimeProtocolEvidenceSurface;



    constructor(
        surface: RuntimeProtocolEvidenceSurface
    ) {

        this.surface = surface;

    }



    /**
     * Produce awareness payload.
     *
     * Observation only.
     */
    createPayload():
        RuntimeProtocolAwarenessPayload {


        const snapshot:
            RuntimeProtocolEvidenceSnapshot =
                this.surface.getSnapshot();



        return {

            evidenceCount:
                snapshot.totalEvidence,


            latestTimestamp:
                snapshot.latestEvidence?.timestamp,


            healthSignal:
                snapshot.totalEvidence > 0
                    ? "Runtime protocol evidence available."
                    : "No runtime protocol evidence."

        };

    }

}