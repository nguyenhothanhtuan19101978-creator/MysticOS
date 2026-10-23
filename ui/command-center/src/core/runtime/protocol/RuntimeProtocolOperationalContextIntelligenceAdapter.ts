/**
 * MysticOS Runtime Protocol Operational Context Intelligence Adapter
 *
 * MCK-029A.6.5
 *
 * Converts operational context into
 * intelligence-readable input.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - decision logic
 * - mutation logic
 * - healing logic
 * - governance authority logic
 */


import {
    RuntimeProtocolOperationalContextAccess
} from "./RuntimeProtocolOperationalContextAccess";


import type {
    RuntimeProtocolOperationalContext
} from "./RuntimeProtocolOperationalContext";




export interface RuntimeProtocolIntelligenceContext {


    /**
     * Runtime context availability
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




export class RuntimeProtocolOperationalContextIntelligenceAdapter {


    private readonly access:
        RuntimeProtocolOperationalContextAccess;



    constructor(
        access: RuntimeProtocolOperationalContextAccess
    ) {

        this.access = access;

    }



    /**
     * Create intelligence context.
     *
     * Observation transformation only.
     */
    createContext(
        key: string
    ):
        RuntimeProtocolIntelligenceContext | undefined {


        const context:
            RuntimeProtocolOperationalContext | undefined =
                this.access.getContext(
                    key
                );



        if (!context) {

            return undefined;

        }



        return {

            runtimeAvailable:
                context.evidenceAvailable,


            constitutionState:
                context.constitutionStatus,


            governanceState:
                context.governanceState

        };

    }

}