/**
 * MysticOS Runtime Protocol Operational Intelligence Runtime Bridge
 *
 * MCK-029A.6.10
 *
 * Bridges operational intelligence snapshot
 * into runtime intelligence context.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - runtime mutation logic
 * - healing logic
 * - decision logic
 * - governance authority logic
 */


import type {
    RuntimeProtocolOperationalIntelligenceSnapshot
} from "./RuntimeProtocolOperationalIntelligenceIntegrationContract";


import {
    RuntimeProtocolOperationalIntelligenceIntegrationContract
} from "./RuntimeProtocolOperationalIntelligenceIntegrationContract";




export interface RuntimeIntelligenceRuntimeContext {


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




export class RuntimeProtocolOperationalIntelligenceRuntimeBridge {


    private readonly contract:
        RuntimeProtocolOperationalIntelligenceIntegrationContract;



    constructor(
        contract: RuntimeProtocolOperationalIntelligenceIntegrationContract
    ) {

        this.contract = contract;

    }



    /**
     * Create runtime intelligence context.
     *
     * Read-only transformation.
     */
    createContext(
        registryKey: string,
        contextKey: string
    ):
        RuntimeIntelligenceRuntimeContext | undefined {


        const snapshot:
            RuntimeProtocolOperationalIntelligenceSnapshot | undefined =
                this.contract.snapshot(
                    registryKey,
                    contextKey
                );



        if (!snapshot) {

            return undefined;

        }



        return {

            available:
                snapshot.runtimeAvailable,


            constitutionState:
                snapshot.constitutionState,


            governanceState:
                snapshot.governanceState

        };

    }

}