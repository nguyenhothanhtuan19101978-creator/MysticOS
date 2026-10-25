import {
    createFaceInteractionRuntime
} from "../FaceInteractionRuntimeFactory";


const runtime =
    createFaceInteractionRuntime(
        "mysticos-face-interaction-runtime-test"
    );


if (
    runtime.source !==
    "WORLD"
) {
    throw new Error(
        "Interaction source must remain WORLD"
    );
}


if (
    runtime.target !==
    "PRESENCE"
) {
    throw new Error(
        "Interaction target must remain PRESENCE"
    );
}


if (
    runtime.type !==
    "OBSERVE"
) {
    throw new Error(
        "Interaction type must remain OBSERVE"
    );
}


if (
    runtime.enabled !==
    true
) {
    throw new Error(
        "Interaction runtime must be enabled"
    );
}


if (
    runtime.propagation !==
    "FACE"
) {
    throw new Error(
        "Interaction propagation must remain FACE"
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
    "MCK-FACE-003.2 Interaction Runtime Test PASS",
    runtime
);