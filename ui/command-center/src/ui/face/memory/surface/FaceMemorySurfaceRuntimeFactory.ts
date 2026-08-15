import type {
    FaceVisualMemoryRecordContract
} from "../contracts/FaceVisualMemoryRecordContract";


import {
    createFaceVisualContinuityIntegration
} from "../integration/FaceVisualContinuityIntegrationProvider";


export interface FaceMemorySurfaceRuntimeContract {

    runtimeId:
        string;

    surfaceId:
        "mysticos-face-presence";

    memory:
        FaceVisualMemoryRecordContract;

    continuity:
        "PRESERVED";

    state:
        "CONTINUOUS";

    visible:
        boolean;

    active:
        boolean;

    intensity:
        number;

    confidence:
        number;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}


export function createFaceMemorySurfaceRuntime(
    runtimeId: string
): FaceMemorySurfaceRuntimeContract {

    const integration =
        createFaceVisualContinuityIntegration(
            "mysticos-face-memory-surface-integration"
        );


    return {

        runtimeId,

        surfaceId:
            "mysticos-face-presence",

        memory:
            integration.memory,

        continuity:
            integration.continuity,

        state:
            integration.adaptiveState,

        visible:
            true,

        active:
            integration.surfaceReady,

        intensity:
            integration.memory.intensity,

        confidence:
            integration.memory.confidence,

        worldAuthority:
            "PRESERVED",

        constitutionBoundary:
            "preserved"

    };

}
