/**
 * MysticOS Runtime Protocol Operational Intelligence Context Surface
 *
 * MCK-029A.6.8
 *
 * Exposes read-only operational intelligence
 * context snapshot.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - reasoning logic
 * - decision logic
 * - mutation logic
 * - governance authority logic
 */


import type {
    RuntimeProtocolIntelligenceContext
} from "./RuntimeProtocolOperationalContextIntelligenceAdapter";


import {
    RuntimeProtocolOperationalIntelligenceContextAccess
} from "./RuntimeProtocolOperationalIntelligenceContextAccess";




export interface RuntimeProtocolOperationalIntelligenceSurfaceSnapshot {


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




export class RuntimeProtocolOperationalIntelligenceContextSurface {


    private readonly access:
        RuntimeProtocolOperationalIntelligenceContextAccess;



    constructor(
        access: RuntimeProtocolOperationalIntelligenceContextAccess
    ) {

        this.access = access;

    }



    /**
     * Create intelligence surface snapshot.
     *
     * Read-only projection.
     */
    getSnapshot(
        registryKey: string,
        contextKey: string
    ):
        RuntimeProtocolOperationalIntelligenceSurfaceSnapshot | undefined {


        const context:
            RuntimeProtocolIntelligenceContext | undefined =
                this.access.getContext(
                    registryKey,
                    contextKey
                );



        if (!context) {

            return undefined;

        }



        return {

            runtimeAvailable:
                context.runtimeAvailable,


            constitutionState:
                context.constitutionState,


            governanceState:
                context.governanceState

        };

    }

}