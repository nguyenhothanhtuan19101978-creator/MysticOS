/**
 * MysticOS Runtime Protocol Evidence Integration Contract
 *
 * MCK-029A.5.20
 *
 * Provides final read-only integration contract
 * for Runtime Protocol Evidence pipeline.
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


import type {
    RuntimeProtocolConstitutionEvidenceView
} from "./RuntimeProtocolEvidenceConstitutionBridge";


import type {
    RuntimeProtocolGovernanceSurfaceSnapshot
} from "./RuntimeProtocolEvidenceGovernanceSurface";


import {
    RuntimeProtocolEvidenceSurface
} from "./RuntimeProtocolEvidenceSurface";


import {
    RuntimeProtocolEvidenceConstitutionBridge
} from "./RuntimeProtocolEvidenceConstitutionBridge";


import {
    RuntimeProtocolEvidenceGovernanceSurface
} from "./RuntimeProtocolEvidenceGovernanceSurface";




export interface RuntimeProtocolEvidenceIntegrationSnapshot {


    /**
     * Total protocol evidence records
     */
    protocolEvidenceCount:
        number;



    /**
     * Latest evidence timestamp
     */
    latestEvidenceTimestamp?:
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




export class RuntimeProtocolEvidenceIntegrationContract {


    private readonly evidenceSurface:
        RuntimeProtocolEvidenceSurface;


    private readonly constitutionBridge:
        RuntimeProtocolEvidenceConstitutionBridge;


    private readonly governanceSurface:
        RuntimeProtocolEvidenceGovernanceSurface;



    constructor(
        evidenceSurface: RuntimeProtocolEvidenceSurface,
        constitutionBridge: RuntimeProtocolEvidenceConstitutionBridge,
        governanceSurface: RuntimeProtocolEvidenceGovernanceSurface
    ) {

        this.evidenceSurface = evidenceSurface;

        this.constitutionBridge = constitutionBridge;

        this.governanceSurface = governanceSurface;

    }



    /**
     * Create final evidence integration snapshot.
     *
     * Read-only aggregation only.
     */
    snapshot():
        RuntimeProtocolEvidenceIntegrationSnapshot {


        const evidence:
            RuntimeProtocolEvidenceSnapshot =
                this.evidenceSurface.getSnapshot();



        const constitution:
            RuntimeProtocolConstitutionEvidenceView =
                this.constitutionBridge.createView();



        const governance:
            RuntimeProtocolGovernanceSurfaceSnapshot =
                this.governanceSurface.getSnapshot();



        return {

            protocolEvidenceCount:
                evidence.totalEvidence,


            latestEvidenceTimestamp:
                evidence.latestEvidence?.timestamp,


            constitutionStatus:
                constitution.protocolStatus,


            governanceState:
                governance.governanceState

        };

    }

}