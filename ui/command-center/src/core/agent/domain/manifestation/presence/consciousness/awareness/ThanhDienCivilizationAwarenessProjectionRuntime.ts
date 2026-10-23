/**
 * MCK-CONSCIOUSNESS-127.22
 *
 * ThanhDien Civilization Awareness Projection Runtime
 *
 * Responsibility:
 * Generates awareness projection observation.
 */

import type {
    ThanhDienCivilizationAwarenessProjectionState
}
from "./ThanhDienCivilizationAwarenessProjectionState";


export class
ThanhDienCivilizationAwarenessProjectionRuntime {


    project(
        state:
        ThanhDienCivilizationAwarenessProjectionState
    ):
    ThanhDienCivilizationAwarenessProjectionState {


        return {

            ...state,


            collectiveIntelligenceLevel:
                normalize(
                    state.collectiveIntelligenceLevel
                ),


            evidenceReferences:
            [
                ...state.evidenceReferences,
                "civilization-awareness-projection-runtime"
            ]

        };

    }

}



function normalize(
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