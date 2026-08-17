/**
 * Founder Spatial Registry Adapter
 *
 * MCK-FOUNDER-SPACE-002.1
 *
 * Boundary:
 *
 * Founder Spatial Registry
 *          |
 *          â†“
 * Composition Runtime
 *
 * Adapter only.
 *
 * MUST NOT:
 * - render UI
 * - execute commands
 * - control governance
 */


import {
    FounderSpatialRegistry
}
from "./FounderSpatialRegistry";


import type {
    FounderSpatialPlacement
}
from "./FounderSpatialPlacementContract";



export class FounderSpatialRegistryAdapter {



    constructor(
        private registry:
            FounderSpatialRegistry
    ){}




    resolveFounderPlacement():

    FounderSpatialPlacement {


        return (

            this.registry
                .getFounderPlacement()

        );

    }



}
