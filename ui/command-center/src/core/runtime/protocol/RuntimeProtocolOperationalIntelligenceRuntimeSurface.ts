/**
 * MysticOS Runtime Protocol Operational Intelligence Runtime Surface
 *
 * MCK-029A.6.11
 *
 * Exposes runtime intelligence context snapshot.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - runtime mutation logic
 * - healing logic
 * - decision logic
 * - governance authority logic
 */


import type {
    RuntimeIntelligenceRuntimeContext
} from "./RuntimeProtocolOperationalIntelligenceRuntimeBridge";


import {
    RuntimeProtocolOperationalIntelligenceRuntimeBridge
} from "./RuntimeProtocolOperationalIntelligenceRuntimeBridge";




export interface RuntimeIntelligenceSurfaceSnapshot {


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




export class RuntimeProtocolOperationalIntelligenceRuntimeSurface {


    private readonly bridge:
        RuntimeProtocolOperationalIntelligenceRuntimeBridge;



    constructor(
        bridge: RuntimeProtocolOperationalIntelligenceRuntimeBridge
    ) {

        this.bridge = bridge;

    }



    /**
     * Create runtime intelligence surface snapshot.
     *
     * Read-only projection.
     */
    getSnapshot(
        registryKey: string,
        contextKey: string
    ):
        RuntimeIntelligenceSurfaceSnapshot | undefined {


        const context:
            RuntimeIntelligenceRuntimeContext | undefined =
                this.bridge.createContext(
                    registryKey,
                    contextKey
                );



        if (!context) {

            return undefined;

        }



        return {

            available:
                context.available,


            constitutionState:
                context.constitutionState,


            governanceState:
                context.governanceState

        };

    }

}