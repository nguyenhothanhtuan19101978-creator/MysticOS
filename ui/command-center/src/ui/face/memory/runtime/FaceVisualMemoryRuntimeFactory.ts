import type {
    FaceVisualMemoryRecordContract,
    FaceVisualMemoryState
} from "../contracts/FaceVisualMemoryRecordContract";


export function createFaceVisualMemoryRuntime(
    memoryId: string,
    state: FaceVisualMemoryState = "CONTINUOUS"
): FaceVisualMemoryRecordContract {

    return {

        memoryId,

        source:
            "ADAPTIVE_VISUAL",

        surfaceId:
            "mysticos-face-presence",

        state,

        intensity:
            0.75,

        confidence:
            0.85,

        timestamp:
            Date.now(),

        enabled:
            true,

        worldAuthority:
            "PRESERVED",

        constitutionBoundary:
            "preserved"

    };

}
