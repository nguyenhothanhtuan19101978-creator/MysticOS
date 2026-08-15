import type {
    FaceVisualCompositionIntegrationContract
} from "./FaceVisualCompositionIntegrationContract";

import {
    createFaceVisualCompositionRuntime
} from "../runtime/FaceVisualCompositionRuntimeFactory";


export function createFaceVisualCompositionIntegrationRuntime(
    integrationId: string
): FaceVisualCompositionIntegrationContract {

    return {

        integrationId,

        composition:
            createFaceVisualCompositionRuntime(
                "mysticos-face-visual-composition"
            ),

        identityBound:
            true,

        worldBound:
            true,

        presenceBound:
            true,

        statusBound:
            true,

        constitutionBoundary:
            "preserved"

    };

}
