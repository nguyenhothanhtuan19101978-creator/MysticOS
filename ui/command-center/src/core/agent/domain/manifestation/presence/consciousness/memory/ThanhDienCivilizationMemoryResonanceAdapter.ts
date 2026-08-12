/**
 * MCK-CONSCIOUSNESS-127.20
 *
 * ThanhDien Civilization Memory Resonance Adapter
 *
 * Responsibility:
 * Converts civilization memory resonance state
 * into memory resonance surface contract.
 *
 * Governance:
 *
 * - Observation only
 * - No memory mutation
 * - No identity mutation
 * - Adapter only
 */

import type {
    ThanhDienCivilizationMemoryResonanceState
} from "./ThanhDienCivilizationMemoryResonanceState";


export interface ThanhDienCivilizationMemoryResonanceBinding {

    /**
     * Stable identity reference.
     */
    readonly identityId:string;


    /**
     * Civilization memory domain.
     */
    readonly memoryDomain:string;


    /**
     * Resonance strength.
     */
    readonly resonanceLevel:number;


    /**
     * Memory continuity state.
     */
    readonly connected:boolean;


    /**
     * Evidence chain.
     */
    readonly evidenceReferences:
        readonly string[];

}


/**
 * Maps memory resonance state
 * into civilization memory surface.
 */
export function bindThanhDienCivilizationMemoryResonance(
    state:
        ThanhDienCivilizationMemoryResonanceState
):
    ThanhDienCivilizationMemoryResonanceBinding {


    return {

        identityId:
            state.identityId,


        memoryDomain:
            state.memoryDomain,


        resonanceLevel:
            state.resonanceLevel,


        connected:
            state.memoryReferences.length > 0,


        evidenceReferences:
            [
                ...state.evidenceReferences,
                "civilization-memory-resonance-binding"
            ]

    };

}