import {
    createFaceVisualIntelligenceMemoryIntegration
} from "../integration/FaceVisualIntelligenceMemoryIntegrationProvider";

import type {
    FaceVisualIntelligenceState
} from "../contracts/FaceVisualIntelligenceContract";


export interface FaceVisualIntelligenceSurfaceRuntime {

    surfaceId:
        string;

    state:
        FaceVisualIntelligenceState;

    intensity:
        number;

    confidence:
        number;

    visible:
        boolean;

    active:
        boolean;

    memoryContinuity:
        "PRESERVED";

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}


export function createFaceVisualIntelligenceSurfaceRuntime(
    surfaceId: string
): FaceVisualIntelligenceSurfaceRuntime {

    const integration =
        createFaceVisualIntelligenceMemoryIntegration(
            "mysticos-face-visual-intelligence-surface-integration"
        );


    return {

        surfaceId,

        state:
            integration.intelligence.state,

        intensity:
            integration.intelligence.intensity,

        confidence:
            integration.intelligence.confidence,

        visible:
            true,

        active:
            integration.intelligence.enabled,

        memoryContinuity:
            integration.continuity,

        worldAuthority:
            integration.worldAuthority,

        constitutionBoundary:
            integration.constitutionBoundary

    };

}
