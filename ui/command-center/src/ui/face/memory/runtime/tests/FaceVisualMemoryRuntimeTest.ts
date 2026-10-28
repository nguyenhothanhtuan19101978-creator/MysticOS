import {
    createFaceVisualMemoryRuntime
} from "../FaceVisualMemoryRuntimeFactory";


const runtime =
    createFaceVisualMemoryRuntime(
        "mysticos-face-visual-memory-runtime-test"
    );


if (
    runtime.source !==
    "ADAPTIVE_VISUAL"
) {
    throw new Error(
        "Visual memory runtime source must remain ADAPTIVE_VISUAL"
    );
}


if (
    runtime.surfaceId !==
    "mysticos-face-presence"
) {
    throw new Error(
        "Visual memory runtime must target Face Presence"
    );
}


if (
    runtime.state !==
    "CONTINUOUS"
) {
    throw new Error(
        "Visual memory runtime state must remain CONTINUOUS"
    );
}


if (
    runtime.intensity !==
    0.75
) {
    throw new Error(
        "Visual memory runtime intensity must remain 0.75"
    );
}


if (
    runtime.confidence !==
    0.85
) {
    throw new Error(
        "Visual memory runtime confidence must remain 0.85"
    );
}


if (
    runtime.enabled !==
    true
) {
    throw new Error(
        "Visual memory runtime must remain enabled"
    );
}


if (
    runtime.timestamp <=
    0
) {
    throw new Error(
        "Visual memory runtime timestamp must be valid"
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
    "MCK-FACE-006.2 Face Visual Memory Runtime Test PASS",
    runtime
);
