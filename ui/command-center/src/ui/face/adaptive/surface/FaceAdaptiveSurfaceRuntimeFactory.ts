import type {
    FaceAdaptiveVisualResponseIntegrationContract
} from "../integration/contracts/FaceAdaptiveVisualResponseIntegrationContract";


import {
    createFaceAdaptiveVisualResponseIntegration
} from "../integration/FaceAdaptiveVisualResponseIntegrationProvider";


export interface FaceAdaptiveSurfaceRuntimeContract {

    runtimeId:
        string;

    surfaceId:
        "mysticos-face-presence";

    integration:
        FaceAdaptiveVisualResponseIntegrationContract;

    state:
        "RESONATING";

    intensity:
        number;

    confidence:
        number;

    visible:
        boolean;

    active:
        boolean;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}


export function createFaceAdaptiveSurfaceRuntime(
    runtimeId: string
): FaceAdaptiveSurfaceRuntimeContract {

    const integration =
        createFaceAdaptiveVisualResponseIntegration(
            "mysticos-face-adaptive-surface-integration"
        );


    return {

        runtimeId,

        surfaceId:
            "mysticos-face-presence",

        integration,

        state:
            "RESONATING",

        intensity:
            integration.responseIntensity,

        confidence:
            integration.responseConfidence,

        visible:
            true,

        active:
            integration.enabled,

        worldAuthority:
            "PRESERVED",

        constitutionBoundary:
            "preserved"

    };

}
