/**
 * MysticOS Runtime Protocol Evidence Governance Surface
 *
 * MCK-029A.5.19
 *
 * Exposes governance-readable observation snapshot.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - governance decision logic
 * - approval logic
 * - mutation logic
 * - healing logic
 */


import type {
    RuntimeProtocolGovernanceObservation
} from "./RuntimeProtocolEvidenceGovernanceObservation";


import {
    RuntimeProtocolEvidenceGovernanceObservation
} from "./RuntimeProtocolEvidenceGovernanceObservation";




export interface RuntimeProtocolGovernanceSurfaceSnapshot {


    /**
     * Number of evidence records observed
     */
    evidenceCount:
        number;



    /**
     * Governance observation state
     */
    governanceState:
        string;



    /**
     * Last observed protocol status
     */
    lastObservedStatus?:
        string;

}




export class RuntimeProtocolEvidenceGovernanceSurface {


    private readonly observation:
        RuntimeProtocolEvidenceGovernanceObservation;



    constructor(
        observation: RuntimeProtocolEvidenceGovernanceObservation
    ) {

        this.observation = observation;

    }



    /**
     * Create governance surface snapshot.
     *
     * Read-only transformation.
     */
    getSnapshot():
        RuntimeProtocolGovernanceSurfaceSnapshot {


        const result:
            RuntimeProtocolGovernanceObservation =
                this.observation.observe();



        return {

            evidenceCount:
                result.evidenceCount,


            governanceState:
                result.observationState,


            lastObservedStatus:
                result.lastObservedStatus

        };

    }

}