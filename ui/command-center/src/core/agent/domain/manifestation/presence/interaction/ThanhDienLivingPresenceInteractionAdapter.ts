/**
 * MCK-CONSCIOUSNESS-127.35
 *
 * ThanhDien Living Presence Interaction Adapter
 *
 * Converts presence observation
 * into interaction surface state.
 *
 * Governance:
 *
 * - Transformation only
 * - No mutation
 */


import type {
    ThanhDienPresenceState
}
from "../ThanhDienPresenceState";


import type {
    ThanhDienLivingPresenceInteractionState
}
from "./ThanhDienLivingPresenceInteractionState";



export function adaptThanhDienLivingPresenceInteraction(

    state:
        ThanhDienPresenceState

):
    ThanhDienLivingPresenceInteractionState {


    return {


        identityId:
            state.identityId,


        interactionMode:
            state.intensity > 0.7
                ? "RESPONDING"
                :
                state.intensity > 0
                    ? "OBSERVING"
                    :
                    "IDLE",


        intensity:
            state.intensity,


        userSignals:
            state.contextSignals,


        feedbackSignals:
            [
                "presence-detected",
                "consciousness-visible"
            ],


        evidenceReferences:
            state.evidenceReferences,


        createdAt:
            state.createdAt

    };

}