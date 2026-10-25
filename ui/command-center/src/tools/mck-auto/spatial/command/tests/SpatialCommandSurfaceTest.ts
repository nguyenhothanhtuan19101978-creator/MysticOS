import { SpatialIntelligenceCommandSurface } from "../SpatialIntelligenceCommandSurface";


export function runSpatialCommandSurfaceTest(): boolean {


    const surface =
        new SpatialIntelligenceCommandSurface();


    const state =
        surface.expose({

            module:
                "MCK-SPACE-001.9",

            approved:
                true,

            reason:
                "accepted",

            confidence:
                1,

            timestamp:
                Date.now()

        });


    return (

        state.status === "APPROVED"

        &&

        state.approved === true

    );

}