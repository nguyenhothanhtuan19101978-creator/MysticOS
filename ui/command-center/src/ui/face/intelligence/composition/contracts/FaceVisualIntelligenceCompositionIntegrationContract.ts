import type {
    FaceVisualIntelligenceSurfaceRuntime
} from "../../surface/FaceVisualIntelligenceSurfaceRuntime";


export interface FaceVisualIntelligenceCompositionIntegrationContract {

    integrationId:
        string;

    surface:
        FaceVisualIntelligenceSurfaceRuntime;

    compositionRole:
        "SUPPORTIVE";

    worldIsPrimary:
        true;

    intelligenceVisible:
        boolean;

    intelligenceActive:
        boolean;

    memoryContinuity:
        "PRESERVED";

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}
