/**
 * MCK-CONSCIOUSNESS-127.34
 *
 * THÁNH ĐIỆN Living Aura Runtime Binding
 *
 * Responsibility:
 *
 * - Bridges presence runtime observation
 *   into visual aura projection
 *
 * Governance:
 *
 * - Binding only
 * - No mutation
 * - No autonomous behavior
 */


import type {
    ThanhDienPresenceState
}
from "../../../core/agent/domain/manifestation/presence/ThanhDienPresenceState";



export interface ThanhDienAuraRuntimeBinding {


    readonly identityId:string;


    readonly presenceMode:string;


    readonly intensity:number;


    readonly evolutionStage:string;


    readonly active:boolean;


    readonly createdAt:string;

}



/**
 * Creates visual runtime binding.
 */
export function bindThanhDienAuraRuntime(
    state:ThanhDienPresenceState
):ThanhDienAuraRuntimeBinding {


    return {

        identityId:
            state.identityId,


        presenceMode:
            state.presenceMode,


        intensity:
            state.intensity,


        evolutionStage:
            state.evolutionStage,


        active:
            state.surfaceBindable,


        createdAt:
            state.createdAt

    };

}