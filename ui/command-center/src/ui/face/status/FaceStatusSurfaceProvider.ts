import type {
    FaceStatusSurfaceContract
} from "./contracts/FaceStatusSurfaceContract";


export function createFaceStatusSurface(
    shellId: string,
    value: string,
    state:
        FaceStatusSurfaceContract["state"] =
        "UNKNOWN"
): FaceStatusSurfaceContract {

    return {

        surfaceId:
            "mysticos-face-status",

        shellId,

        state,

        label:
            "SYSTEM STATUS",

        value,

        visible:
            true,

        constitutionBoundary:
            "preserved"

    };

}
