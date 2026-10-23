/**
 * MCK-CONSCIOUSNESS-127.21
 *
 * ThanhDien Collective Intelligence Surface Adapter
 *
 * Responsibility:
 * Converts collective intelligence
 * resonance into surface contract.
 */


import type {
    ThanhDienCollectiveIntelligenceResonanceState
}
from "./ThanhDienCollectiveIntelligenceResonanceState";


export interface ThanhDienCollectiveIntelligenceSurfaceBinding {


    readonly identityId:string;


    readonly intelligenceDomain:string;


    readonly resonanceLevel:number;


    readonly active:boolean;


    readonly nodeCount:number;


    readonly evidenceReferences:
        readonly string[];

}



export function
bindThanhDienCollectiveIntelligenceSurface(

    state:
    ThanhDienCollectiveIntelligenceResonanceState

):
ThanhDienCollectiveIntelligenceSurfaceBinding {


    return {


        identityId:
            state.identityId,


        intelligenceDomain:
            state.intelligenceDomain,


        resonanceLevel:
            state.resonanceLevel,


        active:
            state.intelligenceNodes.length > 0,


        nodeCount:
            state.intelligenceNodes.length,


        evidenceReferences:
        [
            ...state.evidenceReferences,
            "collective-intelligence-surface-binding"
        ]

    };

}