import {
    createFaceVisualIntelligenceCompositionIntegration
} from "../composition/runtime/FaceVisualIntelligenceCompositionIntegrationRuntime";

import "./FaceVisualIntelligenceSurface.css";


export function FaceVisualIntelligenceSurface() {

    const integration =
        createFaceVisualIntelligenceCompositionIntegration(
            "mysticos-face-visual-intelligence-ui"
        );

    return (

        <section
            className="mysticos-face-visual-intelligence"
            data-face-region="VISUAL_INTELLIGENCE"
            data-composition-role={integration.compositionRole}
            data-intelligence-state={integration.surface.state}
            data-memory-continuity={integration.memoryContinuity}
            data-world-authority={integration.worldAuthority}
            data-constitution-boundary={
                integration.constitutionBoundary
            }
            aria-label="MysticOS Visual Intelligence"
        >

            <div
                className="mysticos-face-visual-intelligence__indicator"
                aria-hidden="true"
            />

            <div
                className="mysticos-face-visual-intelligence__content"
            >

                <span
                    className="mysticos-face-visual-intelligence__label"
                >
                    VISUAL INTELLIGENCE
                </span>

                <span
                    className="mysticos-face-visual-intelligence__state"
                >
                    {integration.surface.state}
                </span>

                <span
                    className="mysticos-face-visual-intelligence__confidence"
                >
                    Confidence{" "}
                    {Math.round(
                        integration.surface.confidence * 100
                    )}
                    %
                </span>

            </div>

        </section>

    );

}
