/**
 * MysticOS Runtime Protocol Evidence Governance Observation
 *
 * MCK-029A.5.18
 *
 * Provides governance-readable observation
 * from Constitution evidence view.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - approval logic
 * - rejection logic
 * - mutation logic
 * - governance decision logic
 */


import type {
    RuntimeProtocolConstitutionEvidenceView
} from "./RuntimeProtocolEvidenceConstitutionBridge";


import {
    RuntimeProtocolEvidenceConstitutionBridge
} from "./RuntimeProtocolEvidenceConstitutionBridge";




export interface RuntimeProtocolGovernanceObservation {


    /**
     * Number of observed evidence records
     */
    evidenceCount:
        number;



    /**
     * Observation state only
     */
    observationState:
        string;



    /**
     * Last observed protocol status
     */
    lastObservedStatus?:
        string;

}




export class RuntimeProtocolEvidenceGovernanceObservation {


    private readonly bridge:
        RuntimeProtocolEvidenceConstitutionBridge;



    constructor(
        bridge: RuntimeProtocolEvidenceConstitutionBridge
    ) {

        this.bridge = bridge;

    }



    /**
     * Generate governance observation.
     *
     * Observation only.
     */
    observe():
        RuntimeProtocolGovernanceObservation {


        const view:
            RuntimeProtocolConstitutionEvidenceView =
                this.bridge.createView();



        return {

            evidenceCount:
                view.evidenceCount,


            observationState:
                view.evidenceCount > 0
                    ? "EVIDENCE_AVAILABLE"
                    : "NO_EVIDENCE",


            lastObservedStatus:
                view.protocolStatus

        };

    }

}