/**
 * MysticOS Runtime Protocol Machine
 *
 * MCK-029A.3
 *
 * Executes Runtime Protocol FSM transitions.
 *
 * This file MUST NOT contain:
 * - domain logic
 * - coordinator logic
 * - runtime healing logic
 * - governance logic
 */


import type {
    RuntimeProtocolState
} from "./RuntimeProtocolState";


import {
    RuntimeProtocolTransitions
} from "./RuntimeProtocolTransition";






export class RuntimeProtocolMachine {





    canTransition(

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









    transition(

        from:
            RuntimeProtocolState,


        to:
            RuntimeProtocolState

    ):
    RuntimeProtocolState {



        if(
            !this.canTransition(
                from,
                to
            )
        ){


            throw new Error(

                `Invalid runtime protocol transition: ${from} -> ${to}`

            );


        }



        return to;


    }









    getAllowedTransitions(

        state:
            RuntimeProtocolState

    ):
    RuntimeProtocolState[] {


        return RuntimeProtocolTransitions

            .filter(

                transition =>

                    transition.from === state

            )

            .map(

                transition =>

                    transition.to

            );


    }









    isTerminal(

        state:
            RuntimeProtocolState

    ):
    boolean {


        return state === "OBSERVED";


    }





}