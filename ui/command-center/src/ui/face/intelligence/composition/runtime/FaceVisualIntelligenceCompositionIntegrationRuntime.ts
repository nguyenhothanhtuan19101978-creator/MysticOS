import type {
    FaceVisualIntelligenceCompositionIntegrationContract
} from "../contracts/FaceVisualIntelligenceCompositionIntegrationContract";


import {
    createFaceVisualIntelligenceSurfaceRuntime
} from "../../surface/FaceVisualIntelligenceSurfaceRuntime";


export function createFaceVisualIntelligenceCompositionIntegration(
    integrationId: string
): FaceVisualIntelligenceCompositionIntegrationContract {

    const surface =
        createFaceVisualIntelligenceSurfaceRuntime(
            "mysticos-face-visual-intelligence"
        );


    return {

        integrationId,

        surface,

        compositionRole:
            "SUPPORTIVE",

        worldIsPrimary:
            true,

        intelligenceVisible:
            surface.visible,

        intelligenceActive:
            surface.active,

        memoryContinuity:
            surface.memoryContinuity,

        worldAuthority:
            surface.worldAuthority,

        constitutionBoundary:
            surface.constitutionBoundary

    };

}
