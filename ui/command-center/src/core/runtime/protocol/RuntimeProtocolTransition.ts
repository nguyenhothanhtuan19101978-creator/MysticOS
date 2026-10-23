/**
 * MysticOS Runtime Protocol Transition
 *
 * MCK-029A.2
 *
 * Defines valid transitions inside
 * Runtime Protocol FSM.
 *
 * This file MUST NOT contain:
 * - state mutation
 * - domain logic
 * - coordinator logic
 * - execution logic
 */


import type {
    RuntimeProtocolState
} from "./RuntimeProtocolState";




export interface RuntimeProtocolTransition {


    from:
        RuntimeProtocolState;


    to:
        RuntimeProtocolState;


}







export const RuntimeProtocolTransitions:
    RuntimeProtocolTransition[] =
[

    {
        from:
            "REQUESTED",

        to:
            "VALIDATING"
    },


    {
        from:
            "VALIDATING",

        to:
            "AUTHORIZED"
    },


    {
        from:
            "VALIDATING",

        to:
            "REJECTED"
    },


    {
        from:
            "AUTHORIZED",

        to:
            "APPROVED"
    },


    {
        from:
            "APPROVED",

        to:
            "EXECUTING"
    },


    {
        from:
            "EXECUTING",

        to:
            "VERIFYING"
    },


    {
        from:
            "EXECUTING",

        to:
            "FAILED"
    },


    {
        from:
            "VERIFYING",

        to:
            "COMPLETED"
    },


    {
        from:
            "VERIFYING",

        to:
            "FAILED"
    },


    {
        from:
            "COMPLETED",

        to:
            "OBSERVED"
    },


    {
        from:
            "FAILED",

        to:
            "OBSERVED"
    }


];








export function canRuntimeProtocolTransition(

    from:
        RuntimeProtocolState,


    to:
        RuntimeProtocolState

):
boolean {


    return RuntimeProtocolTransitions
        .some(
            transition =>

                transition.from === from

                &&

                transition.to === to

        );


}