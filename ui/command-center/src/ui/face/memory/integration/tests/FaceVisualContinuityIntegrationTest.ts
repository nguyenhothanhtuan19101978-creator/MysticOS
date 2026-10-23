import {
    createFaceVisualContinuityIntegration
} from "../FaceVisualContinuityIntegrationProvider";


const integration =
    createFaceVisualContinuityIntegration(
        "mysticos-face-visual-continuity-integration-test"
    );


if (
    integration.memory.source !==
    "ADAPTIVE_VISUAL"
) {
    throw new Error(
        "Continuity memory source must remain ADAPTIVE_VISUAL"
    );
}


if (
    integration.memory.surfaceId !==
    "mysticos-face-presence"
) {
    throw new Error(
        "Continuity memory must target Face Presence"
    );
}


if (
    integration.continuity !==
    "PRESERVED"
) {
    throw new Error(
        "Visual continuity must remain PRESERVED"
    );
}


if (
    integration.surfaceReady !==
    true
) {
    throw new Error(
        "Face surface must be ready for continuity"
    );
}


if (
    integration.adaptiveState !==
    "CONTINUOUS"
) {
    throw new Error(
        "Adaptive state must remain CONTINUOUS"
    );
}


if (
    integration.worldAuthority !==
    "PRESERVED"
) {
    throw new Error(
        "World authority must remain PRESERVED"
    );
}


if (
    integration.constitutionBoundary !==
    "preserved"
) {
    throw new Error(
        "Constitution boundary must remain preserved"
    );
}


console.log(
    "MCK-FACE-006.3 Visual Continuity Integration Test PASS",
    integration
);
