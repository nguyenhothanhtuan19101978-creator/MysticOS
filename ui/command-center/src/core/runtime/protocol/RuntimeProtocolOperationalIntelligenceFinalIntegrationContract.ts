/**
 * MysticOS Runtime Protocol Operational Intelligence
 * Final Integration Contract
 *
 * MCK-029A.6.12
 *
 * Provides final read-only integration point
 * for Runtime Intelligence consumers.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - reasoning logic
 * - decision logic
 * - mutation logic
 * - healing logic
 * - governance authority logic
 */


import type {
    RuntimeIntelligenceSurfaceSnapshot
} from "./RuntimeProtocolOperationalIntelligenceRuntimeSurface";


import {
    RuntimeProtocolOperationalIntelligenceRuntimeSurface
} from "./RuntimeProtocolOperationalIntelligenceRuntimeSurface";




export interface RuntimeProtocolOperationalIntelligenceFinalSnapshot {


    /**
     * Runtime intelligence availability
     */
    available:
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




export class RuntimeProtocolOperationalIntelligenceFinalIntegrationContract {


    private readonly surface:
        RuntimeProtocolOperationalIntelligenceRuntimeSurface;



    constructor(
        surface: RuntimeProtocolOperationalIntelligenceRuntimeSurface
    ) {

        this.surface = surface;

    }



    /**
     * Create final runtime intelligence snapshot.
     *
     * Read-only aggregation only.
     */
    snapshot(
        registryKey: string,
        contextKey: string
    ):
        RuntimeProtocolOperationalIntelligenceFinalSnapshot | undefined {


        const runtimeSnapshot:
            RuntimeIntelligenceSurfaceSnapshot | undefined =
                this.surface.getSnapshot(
                    registryKey,
                    contextKey
                );



        if (!runtimeSnapshot) {

            return undefined;

        }



        return {

            available:
                runtimeSnapshot.available,


            constitutionState:
                runtimeSnapshot.constitutionState,


            governanceState:
                runtimeSnapshot.governanceState

        };

    }

}