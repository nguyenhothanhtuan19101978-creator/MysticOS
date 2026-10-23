/**
 * Founder Spatial Registry Adapter
 *
 * MCK-FOUNDER-SPACE-002.1
 *
 * Boundary:
 *
 * Founder Spatial Registry
 *          |
 *          ↓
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


    private readonly registry:
        FounderSpatialRegistry;



    private readonly founderId:
        string;



    constructor(
        registry: FounderSpatialRegistry,
        founderId:string = "founder"
    ) {

        this.registry =
            registry;


        this.founderId =
            founderId;

    }



    resolveFounderPlacement():
    FounderSpatialPlacement {


        const placement =
            this.registry
                .getFounderPlacement(
                    this.founderId
                );



        if (
            !placement ||
            typeof placement !== "object"
        ) {

            throw new Error(
                "Founder spatial placement not found"
            );

        }



        return placement as FounderSpatialPlacement;

    }


}