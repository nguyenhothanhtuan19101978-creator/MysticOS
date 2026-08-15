import type {
    FaceRootShellContract
} from "../contracts/FaceRootShellContract";

export function createFaceRootShellRuntime(
    shellId: string
): FaceRootShellContract {

    return {
        shellId,

        regions: [
            "IDENTITY",
            "WORLD",
            "PRESENCE",
            "STATUS"
        ],

        worldSurface:
            "LIVING_WORLD",

        constitutionBoundary:
            "preserved"
    };
}
