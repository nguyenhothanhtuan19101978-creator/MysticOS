/**
 * MysticOS Runtime Protocol Operational Intelligence Integration Contract
 *
 * MCK-029A.6.9
 *
 * Provides stable read-only integration contract
 * for operational intelligence consumers.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - reasoning logic
 * - decision logic
 * - mutation logic
 * - governance authority logic
 */


import type {
    RuntimeProtocolOperationalIntelligenceSurfaceSnapshot
} from "./RuntimeProtocolOperationalIntelligenceContextSurface";


import {
    RuntimeProtocolOperationalIntelligenceContextSurface
} from "./RuntimeProtocolOperationalIntelligenceContextSurface";




export interface RuntimeProtocolOperationalIntelligenceSnapshot {


    /**
     * Runtime evidence availability
     */
    runtimeAvailable:
        boolean;



    /**
     * Constitution observation state
     */
    constitutionState:
        string;



    /**
     * Governance observation state
     */
    governanceState:
        string;

}




export class RuntimeProtocolOperationalIntelligenceIntegrationContract {


    private readonly surface:
        RuntimeProtocolOperationalIntelligenceContextSurface;



    constructor(
        surface: RuntimeProtocolOperationalIntelligenceContextSurface
    ) {

        this.surface = surface;

    }



    /**
     * Create operational intelligence snapshot.
     *
     * Read-only aggregation.
     */
    snapshot(
        registryKey: string,
        contextKey: string
    ):
        RuntimeProtocolOperationalIntelligenceSnapshot | undefined {


        const surfaceSnapshot:
            RuntimeProtocolOperationalIntelligenceSurfaceSnapshot | undefined =
                this.surface.getSnapshot(
                    registryKey,
                    contextKey
                );



        if (!surfaceSnapshot) {

            return undefined;

        }



        return {

            runtimeAvailable:
                surfaceSnapshot.runtimeAvailable,


            constitutionState:
                surfaceSnapshot.constitutionState,


            governanceState:
                surfaceSnapshot.governanceState

        };

    }

}