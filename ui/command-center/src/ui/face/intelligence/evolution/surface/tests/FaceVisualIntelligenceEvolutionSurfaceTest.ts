import {
    createFaceVisualIntelligenceEvolutionSurface
} from "../runtime/FaceVisualIntelligenceEvolutionSurfaceRuntime";


const surface =
    createFaceVisualIntelligenceEvolutionSurface(
        "mysticos-face-visual-intelligence-evolution-surface-test"
    );


if (
    surface.governance.decision !==
    "ALLOW"
) {
    throw new Error(
        "Evolution surface governance decision must be ALLOW"
    );
}


if (
    surface.evolutionAuthorized !==
    true
) {
    throw new Error(
        "Evolution surface must be authorized"
    );
}


if (
    surface.state !==
    "LEARNING"
) {
    throw new Error(
        "Evolution surface state must remain LEARNING"
    );
}


if (
    surface.mode !==
    "ADAPTIVE"
) {
    throw new Error(
        "Evolution surface mode must remain ADAPTIVE"
    );
}


if (
    surface.visible !==
    true
) {
    throw new Error(
        "Evolution surface must be visible"
    );
}


if (
    surface.active !==
    true
) {
    throw new Error(
        "Evolution surface must be active"
    );
}


if (
    surface.autonomousMutation !==
    false
) {
    throw new Error(
        "Evolution surface must not autonomously mutate"
    );
}


if (
    surface.worldAuthority !==
    "PRESERVED"
) {
    throw new Error(
        "World Authority must remain PRESERVED"
    );
}


if (
    surface.constitutionBoundary !==
    "preserved"
) {
    throw new Error(
        "Constitution boundary must remain preserved"
    );
}


console.log(
    "MCK-FACE-008.5 Visual Intelligence Evolution Surface Test PASS",
    surface
);
