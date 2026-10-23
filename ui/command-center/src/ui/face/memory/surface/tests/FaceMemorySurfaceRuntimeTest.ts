import {
    createFaceMemorySurfaceRuntime
} from "../FaceMemorySurfaceRuntimeFactory";


const runtime =
    createFaceMemorySurfaceRuntime(
        "mysticos-face-memory-surface-runtime-test"
    );


if (
    runtime.surfaceId !==
    "mysticos-face-presence"
) {
    throw new Error(
        "Memory surface must target Face Presence"
    );
}


if (
    runtime.continuity !==
    "PRESERVED"
) {
    throw new Error(
        "Visual continuity must remain PRESERVED"
    );
}


if (
    runtime.state !==
    "CONTINUOUS"
) {
    throw new Error(
        "Memory surface state must remain CONTINUOUS"
    );
}


if (
    runtime.visible !==
    true
) {
    throw new Error(
        "Memory surface must remain visible"
    );
}


if (
    runtime.active !==
    true
) {
    throw new Error(
        "Memory surface must remain active"
    );
}


if (
    runtime.intensity !==
    0.75
) {
    throw new Error(
        "Memory surface intensity must remain 0.75"
    );
}


if (
    runtime.confidence !==
    0.85
) {
    throw new Error(
        "Memory surface confidence must remain 0.85"
    );
}


if (
    runtime.memory.state !==
    "CONTINUOUS"
) {
    throw new Error(
        "Underlying memory must remain CONTINUOUS"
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
    "MCK-FACE-006.4 Face Memory Surface Runtime Test PASS",
    runtime
);
