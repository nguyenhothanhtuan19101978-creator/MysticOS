import {
    createFaceExperienceSurfaceRuntime
} from "../FaceExperienceSurfaceRuntimeFactory";


const runtime =
    createFaceExperienceSurfaceRuntime(
        "mysticos-face-experience-surface-runtime-test"
    );


if (
    runtime.surfaceId !==
    "mysticos-face-presence"
) {
    throw new Error(
        "Experience surface must target Face Presence"
    );
}


if (
    runtime.response.source !==
    "WORLD"
) {
    throw new Error(
        "Experience surface source must remain WORLD"
    );
}


if (
    runtime.response.target !==
    "PRESENCE"
) {
    throw new Error(
        "Experience surface target must remain PRESENCE"
    );
}


if (
    runtime.response.response !==
    "RESONATE"
) {
    throw new Error(
        "Experience surface response must remain RESONATE"
    );
}


if (
    runtime.visible !==
    true
) {
    throw new Error(
        "Experience surface must remain visible"
    );
}


if (
    runtime.active !==
    true
) {
    throw new Error(
        "Experience surface runtime must remain active"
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
    "MCK-FACE-004.4 Face Surface Runtime Test PASS",
    runtime
);
