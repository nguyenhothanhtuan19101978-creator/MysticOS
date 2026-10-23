/**
 * MysticOS Runtime Protocol Governance Alignment Surface
 *
 * MCK-029A.7.5
 *
 * Exposes governance alignment observation snapshot.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - governance decision logic
 * - approval logic
 * - mutation logic
 * - authority escalation logic
 */


import {
    RuntimeProtocolGovernanceAlignmentAccess
} from "./RuntimeProtocolGovernanceAlignmentAccess";


import type {
    RuntimeProtocolGovernanceAlignmentSnapshot
} from "./RuntimeProtocolIntelligenceGovernanceAlignmentContract";




export interface RuntimeProtocolGovernanceAlignmentSurfaceSnapshot {


    /**
     * Runtime intelligence availability
     */
    runtimeAvailable:
        boolean;



    /**
     * Constitution alignment observation
     */
    constitutionAlignment:
        string;



    /**
     * Governance alignment observation
     */
    governanceAlignment:
        string;

}




export class RuntimeProtocolGovernanceAlignmentSurface {


    private readonly access:
        RuntimeProtocolGovernanceAlignmentAccess;



    constructor(
        access:
            RuntimeProtocolGovernanceAlignmentAccess
    ) {

        this.access = access;

    }



    /**
     * Create governance alignment surface snapshot.
     *
     * Read-only projection.
     */
    getSnapshot(
        key: string,
        registryKey: string,
        contextKey: string
    ):
        RuntimeProtocolGovernanceAlignmentSurfaceSnapshot | undefined {


        const alignment:
            RuntimeProtocolGovernanceAlignmentSnapshot | undefined =
                this.access.getAlignment(
                    key,
                    registryKey,
                    contextKey
                );



        if (!alignment) {

            return undefined;

        }



        return {

            runtimeAvailable:
                alignment.runtimeAvailable,


            constitutionAlignment:
                alignment.constitutionAlignment,


            governanceAlignment:
                alignment.governanceAlignment

        };

    }

}