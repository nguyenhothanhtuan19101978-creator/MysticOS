import type {
    FaceWorldSurfaceContract
} from "./contracts/FaceWorldSurfaceContract";


/**
 * MCK-FACE-001.4
 *
 * Face World Surface Provider
 *
 * Presentation-only boundary.
 *
 * Does not create or mutate the World runtime.
 */

export class FaceWorldSurfaceProvider {

    provide(
        shellId: string
    ): FaceWorldSurfaceContract {

        return {

            surfaceId:
                "mysticos-face-world",

            shellId,

            worldSurface:
                "LIVING_WORLD",

            state:
                "visible",

            runtimeBinding:
                "mysticos-world-composition",

            constitutionBoundary:
                "preserved"

        };

    }

}
