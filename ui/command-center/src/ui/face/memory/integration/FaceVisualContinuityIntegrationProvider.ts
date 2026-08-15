import type {
    FaceVisualContinuityIntegrationContract
} from "./contracts/FaceVisualContinuityIntegrationContract";


import {
    createFaceVisualMemoryRuntime
} from "../runtime/FaceVisualMemoryRuntimeFactory";


export function createFaceVisualContinuityIntegration(
    integrationId: string
): FaceVisualContinuityIntegrationContract {

    const memory =
        createFaceVisualMemoryRuntime(
            "mysticos-face-visual-continuity-memory"
        );


    return {

        integrationId,

        memory,

        continuity:
            "PRESERVED",

        surfaceReady:
            memory.enabled &&
            memory.state === "CONTINUOUS",

        adaptiveState:
            "CONTINUOUS",

        worldAuthority:
            "PRESERVED",

        constitutionBoundary:
            "preserved"

    };

}
