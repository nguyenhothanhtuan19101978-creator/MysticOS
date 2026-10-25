import {
    createFaceVisualCompositionIntegrationRuntime
} from "../FaceVisualCompositionIntegrationRuntimeFactory";


const runtime =
    createFaceVisualCompositionIntegrationRuntime(
        "mysticos-face-visual-integration-test"
    );


if (
    runtime.integrationId !==
    "mysticos-face-visual-integration-test"
) {
    throw new Error(
        "Invalid integrationId"
    );
}


if (
    runtime.composition.compositionId !==
    "mysticos-face-visual-composition"
) {
    throw new Error(
        "Visual composition not bound"
    );
}


if (!runtime.identityBound) {
    throw new Error(
        "Identity surface not bound"
    );
}


if (!runtime.worldBound) {
    throw new Error(
        "World surface not bound"
    );
}


if (!runtime.presenceBound) {
    throw new Error(
        "Presence surface not bound"
    );
}


if (!runtime.statusBound) {
    throw new Error(
        "Status surface not bound"
    );
}


if (
    runtime.constitutionBoundary !==
    "preserved"
) {
    throw new Error(
        "Constitution boundary violated"
    );
}


console.log(
    "MCK-FACE-002.3 Visual Composition Integration Test PASS",
    runtime
);
