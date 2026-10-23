/**
 * MysticOS Runtime Protocol State
 *
 * MCK-029A.1
 *
 * Single source of truth for
 * Runtime Protocol FSM states.
 *
 * This file MUST NOT contain:
 * - domain logic
 * - coordinator logic
 * - runtime healing logic
 * - governance logic
 */


export type RuntimeProtocolState =

    | "REQUESTED"

    | "VALIDATING"

    | "REJECTED"

    | "AUTHORIZED"

    | "APPROVED"

    | "EXECUTING"

    | "VERIFYING"

    | "COMPLETED"

    | "FAILED"

    | "OBSERVED";



export const RuntimeProtocolTerminalStates:
    RuntimeProtocolState[] =
[
    "OBSERVED"
];



export function isRuntimeProtocolTerminal(
    state: RuntimeProtocolState
):
boolean {

    return RuntimeProtocolTerminalStates
        .includes(state);

}