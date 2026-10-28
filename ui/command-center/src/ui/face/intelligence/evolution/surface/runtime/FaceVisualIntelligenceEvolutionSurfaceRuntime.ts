import type {
    FaceVisualIntelligenceEvolutionSurfaceContract
} from "../contracts/FaceVisualIntelligenceEvolutionSurfaceContract";

import {
    createFaceVisualIntelligenceEvolutionGovernance
} from "../../governance/runtime/FaceVisualIntelligenceEvolutionGovernanceRuntime";


export function createFaceVisualIntelligenceEvolutionSurface(
    surfaceId: string
): FaceVisualIntelligenceEvolutionSurfaceContract {

    const governance =
        createFaceVisualIntelligenceEvolutionGovernance(
            "mysticos-face-visual-intelligence-evolution-surface-governance"
        );


    if (
        governance.decision !==
        "ALLOW"
    ) {
        throw new Error(
            "Evolution surface requires governance ALLOW"
        );
    }


    if (
        governance.evolutionAuthorized !==
        true
    ) {
        throw new Error(
            "Evolution surface is not authorized"
        );
    }


    return {

        surfaceId,

        governance,

        state:
            governance.integration.evolution.state,

        mode:
            governance.integration.evolution.mode,

        intensity:
            governance.integration.evolution.intensity,

        confidence:
            governance.integration.evolution.confidence,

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
