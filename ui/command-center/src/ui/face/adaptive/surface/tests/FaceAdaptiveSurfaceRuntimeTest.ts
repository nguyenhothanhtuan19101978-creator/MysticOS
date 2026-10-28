import {
    createFaceAdaptiveSurfaceRuntime
} from "../FaceAdaptiveSurfaceRuntimeFactory";


const runtime =
    createFaceAdaptiveSurfaceRuntime(
        "mysticos-face-adaptive-surface-runtime-test"
    );


if (
    runtime.surfaceId !==
    "mysticos-face-presence"
) {
    throw new Error(
        "Adaptive surface must target Face Presence"
    );
}


if (
    runtime.integration.response !==
    "RESONATE"
) {
    throw new Error(
        "Adaptive surface response must remain RESONATE"
    );
}


if (
    runtime.state !==
    "RESONATING"
) {
    throw new Error(
        "Adaptive surface state must remain RESONATING"
    );
}


if (
    runtime.intensity !==
    0.75
) {
    throw new Error(
        "Adaptive surface intensity must remain 0.75"
    );
}


if (
    runtime.confidence !==
    0.85
) {
    throw new Error(
        "Adaptive surface confidence must remain 0.85"
    );
}


if (
    runtime.visible !==
    true
) {
    throw new Error(
        "Adaptive surface must remain visible"
    );
}


if (
    runtime.active !==
    true
) {
    throw new Error(
        "Adaptive surface must remain active"
    );
}


if (
    runtime.worldAuthority !==
    "PRESERVED"
) {
    throw new Error(
        "World authority must remain PRESERVED"
    );
}


if (
    runtime.constitutionBoundary !==
    "preserved"
) {
    throw new Error(
        "Constitution boundary must remain preserved"
    );
}


console.log(
    "MCK-FACE-005.4 Adaptive Face Surface Runtime Test PASS",
    runtime
);
