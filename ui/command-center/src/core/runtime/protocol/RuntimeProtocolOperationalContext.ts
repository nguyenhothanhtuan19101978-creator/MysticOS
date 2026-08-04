/**
 * MysticOS Runtime Protocol Operational Context
 *
 * MCK-029A.6.1
 *
 * Defines read-only operational context
 * derived from Runtime Protocol observations.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - healing logic
 * - governance decision logic
 */


import type {
    RuntimeProtocolEvidenceIntegrationSnapshot
} from "./RuntimeProtocolEvidenceIntegrationContract";




export interface RuntimeProtocolOperationalContext {


    /**
     * Protocol evidence availability
     */
    evidenceAvailable:
        boolean;



    /**
     * Latest evidence timestamp
     */
    lastEvidenceTimestamp?:
        number;



    /**
     * Constitution observation state
     */
    constitutionStatus:
        string;



    /**
     * Governance observation state
     */
    governanceState:
        string;

}




export class RuntimeProtocolOperationalContextBuilder {


    /**
     * Build operational context
     *
     * Read-only transformation.
     */
    static fromEvidenceSnapshot(
        snapshot:
            RuntimeProtocolEvidenceIntegrationSnapshot
    ):
        RuntimeProtocolOperationalContext {


        return {

            evidenceAvailable:
                snapshot.protocolEvidenceCount > 0,


            lastEvidenceTimestamp:
                snapshot.latestEvidenceTimestamp,


            constitutionStatus:
                snapshot.constitutionStatus,


            governanceState:
                snapshot.governanceState

        };

    }

}