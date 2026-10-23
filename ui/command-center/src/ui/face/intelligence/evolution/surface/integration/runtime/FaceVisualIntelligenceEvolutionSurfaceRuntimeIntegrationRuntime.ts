import type {
    FaceVisualIntelligenceEvolutionSurfaceRuntimeIntegrationContract
} from "../contracts/FaceVisualIntelligenceEvolutionSurfaceRuntimeIntegrationContract";

import {
    createFaceVisualIntelligenceEvolutionSurface
} from "../../runtime/FaceVisualIntelligenceEvolutionSurfaceRuntime";


export function createFaceVisualIntelligenceEvolutionSurfaceRuntimeIntegration(
    integrationId: string
): FaceVisualIntelligenceEvolutionSurfaceRuntimeIntegrationContract {

    const surface =
        createFaceVisualIntelligenceEvolutionSurface(
            "mysticos-face-visual-intelligence-evolution-runtime-surface"
        );


    if (
        surface.governance.decision !==
        "ALLOW"
    ) {
        throw new Error(
            "Evolution surface runtime requires governance ALLOW"
        );
    }


    return {

        integrationId,

        surface,

        surfaceBound:
            true,

        governanceBound:
            true,

        evolutionBound:
            true,

        visible:
            true,

        active:
            true,

        evolutionAuthorized:
            true,

        autonomousMutation:
            false,

        worldAuthority:
            "PRESERVED",

        constitutionBoundary:
            "preserved"

    };

}
