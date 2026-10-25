import type {
    FaceVisualCompositionIntegrationContract
} from "./FaceVisualCompositionIntegrationContract";


import {
    createFaceVisualCompositionRuntime
} from "../runtime/FaceVisualCompositionRuntimeFactory";


export function createFaceVisualCompositionIntegrationRuntime(
    integrationId: string,
    shellId:
        string =
        "mysticos-face-root-runtime-test"
): FaceVisualCompositionIntegrationContract {

    return {

        integrationId,

        composition:
            createFaceVisualCompositionRuntime(
                "mysticos-face-visual-composition",
                shellId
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
