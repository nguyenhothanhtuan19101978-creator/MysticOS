/**
 * MCK-CONSCIOUSNESS-127.33
 *
 * THÁNH ĐIỆN Aura Visual Intelligence Adapter
 */


import type {
    ThanhDienPresenceState
}
from "../../../core/agent/domain/manifestation/presence/ThanhDienPresenceState";


import type {
    ThanhDienAuraVisualState,
    ThanhDienAuraVisualIntensity
}
from "./ThanhDienAuraVisualState";



function resolveIntensity(
    value:number
):ThanhDienAuraVisualIntensity {


    if(value <= 0)
    {
        return "DORMANT";
    }


    if(value < 0.25)
    {
        return "LOW";
    }


    if(value < 0.5)
    {
        return "MEDIUM";
    }


    if(value < 0.85)
    {
        return "HIGH";
    }


    return "TRANSCENDENT";

}



export function adaptThanhDienAuraVisualState(
    state:ThanhDienPresenceState
):ThanhDienAuraVisualState {


    return {

        identityId:
            state.identityId,


        visualMode:
            state.presenceMode,


        intensity:
            resolveIntensity(
                state.intensity
            ),


        evolutionStage:
            state.evolutionStage,


        active:
            state.intensity > 0,


        createdAt:
            state.createdAt

    };

}