/**
 * MysticOS Runtime Protocol Governance Alignment Provider
 *
 * MCK-029A.7.2
 *
 * Provides read-only governance alignment snapshots
 * derived from Runtime Intelligence observations.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - governance decision logic
 * - approval logic
 * - mutation logic
 * - healing logic
 */


import {
    RuntimeProtocolOperationalIntelligenceFinalIntegrationContract
} from "./RuntimeProtocolOperationalIntelligenceFinalIntegrationContract";


import {
    RuntimeProtocolIntelligenceGovernanceAlignmentContract
} from "./RuntimeProtocolIntelligenceGovernanceAlignmentContract";


import type {
    RuntimeProtocolGovernanceAlignmentSnapshot
} from "./RuntimeProtocolIntelligenceGovernanceAlignmentContract";




export class RuntimeProtocolGovernanceAlignmentProvider {


    private readonly contract:
        RuntimeProtocolOperationalIntelligenceFinalIntegrationContract;



    constructor(
        contract:
            RuntimeProtocolOperationalIntelligenceFinalIntegrationContract
    ) {

        this.contract = contract;

    }



    /**
     * Retrieve governance alignment observation.
     *
     * Read-only transformation.
     */
    getAlignment(
        registryKey: string,
        contextKey: string
    ):
        RuntimeProtocolGovernanceAlignmentSnapshot | undefined {


        const snapshot =
            this.contract.snapshot(
                registryKey,
                contextKey
            );



        if (!snapshot) {

            return undefined;

        }



        return RuntimeProtocolIntelligenceGovernanceAlignmentContract
            .create(
                snapshot
            );

    }

}