/**
 * Founder Zone Runtime Consumer
 *
 * MCK-FOUNDER-SPACE-002.3
 *
 * UI boundary:
 *
 * Runtime State
 *       |
 *       â†“
 * Founder Zone
 */


import type {
    FounderPlacementRuntimeState
}
from "../../../core/spatial/founder/FounderPlacementRuntimeBinding";



export interface FounderZoneRuntimeConsumerProps {


    runtime:
    FounderPlacementRuntimeState;


}



export function consumeFounderZoneRuntime(

    runtime:
    FounderPlacementRuntimeState

){


    return {


        visible:
            runtime.visible,


        transform:
            runtime.transform


    };


}
