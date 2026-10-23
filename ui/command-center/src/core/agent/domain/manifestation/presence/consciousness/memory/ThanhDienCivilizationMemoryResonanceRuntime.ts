/**
 * MCK-CONSCIOUSNESS-127.20
 *
 * ThanhDien Civilization Memory Resonance Runtime
 *
 * Responsibility:
 * Maintains resonance observation.
 *
 * Governance:
 *
 * - Runtime observation only
 * - No persistence ownership
 * - No memory editing
 */


import type {
    ThanhDienCivilizationMemoryResonanceState
}
from "./ThanhDienCivilizationMemoryResonanceState";


export class
ThanhDienCivilizationMemoryResonanceRuntime {


    observe(
        state:
        ThanhDienCivilizationMemoryResonanceState
    ):
    ThanhDienCivilizationMemoryResonanceState {


        return {

            ...state,


            resonanceLevel:
                normalizeResonance(
                    state.resonanceLevel
                ),


            evidenceReferences:
            [
                ...state.evidenceReferences,
                "civilization-memory-resonance-runtime"
            ]

        };

    }

}



function normalizeResonance(
    value:number
):number {

    return Math.max(
        0,
        Math.min(
            value,
            1
        )
    );

}