import type {
    FacePresenceSurfaceContract
} from "./contracts/FacePresenceSurfaceContract";


/**
 * MCK-FACE-001.5
 *
 * Face Presence Surface Provider
 *
 * Responsibility:
 * Creates a presentation-only presence surface.
 *
 * No execution.
 * No mutation.
 */

export class FacePresenceSurfaceProvider {

    provide(
        shellId: string,
        presenceId: string,
        state:
            FacePresenceSurfaceContract["state"] = "VISIBLE",
        intensity: number = 0.5
    ): FacePresenceSurfaceContract {

        return {

            surfaceId:
                "mysticos-face-presence",

            shellId,

            presenceId,

            state,

            visible:
                true,

            intensity:
                Math.max(
                    0,
                    Math.min(
                        intensity,
                        1
                    )
                ),

            source:
                "MYSTICOS_PRESENCE_BRIDGE",

            constitutionBoundary:
                "preserved"

        };

    }

}
