/**
 * MCK-FACE-001.4
 *
 * Face World Surface Contract
 *
 * Presentation boundary between MysticOS Face Root Shell
 * and the existing MysticOS World composition runtime.
 *
 * No world-engine creation.
 * No runtime mutation.
 * No governance mutation.
 */

export type FaceWorldSurfaceState =
    | "hidden"
    | "visible"
    | "observing";

export interface FaceWorldSurfaceContract {

    surfaceId: string;

    shellId: string;

    worldSurface:
        "LIVING_WORLD";

    state:
        FaceWorldSurfaceState;

    runtimeBinding:
        "mysticos-world-composition";

    constitutionBoundary:
        "preserved"
        | "violated";

}
