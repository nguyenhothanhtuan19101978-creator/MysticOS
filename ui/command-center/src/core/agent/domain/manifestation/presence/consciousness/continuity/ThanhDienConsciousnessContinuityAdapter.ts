/**
 * MCK-CONSCIOUSNESS-127.19
 *
 * ThanhDien Consciousness Continuity Adapter
 *
 * Responsibility:
 * Converts continuity state
 * into runtime surface contract.
 */


import type {
    ThanhDienConsciousnessContinuityState
}
from "./ThanhDienConsciousnessContinuityState";


export interface ThanhDienConsciousnessContinuityBinding {


    readonly identityId:string;


    readonly continuityStatus:string;


    readonly active:boolean;


    readonly evidenceReferences:
        readonly string[];

}


export function bindThanhDienConsciousnessContinuity(

    state:
    ThanhDienConsciousnessContinuityState

):
ThanhDienConsciousnessContinuityBinding {


    return {

        identityId:
            state.identityId,


        continuityStatus:
            state.continuityStatus,


        active:
            state.continuityStatus === "ACTIVE",


        evidenceReferences:
        [
            ...state.evidenceReferences,
            "continuity-binding"
        ]

    };

}