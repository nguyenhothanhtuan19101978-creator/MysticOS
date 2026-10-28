import {
    createFaceRootActivationRuntime
} from "../FaceRootActivationRuntimeFactory";


const runtime =
    createFaceRootActivationRuntime(
        "mysticos-face-root-activation-test"
    );


if (
    runtime.activationId !==
    "mysticos-face-root-activation-test"
) {

    throw new Error(
        "Invalid activation id"
    );

}


if (
    runtime.shell.shellType !==
    "MYSTICOS_FACE_ROOT"
) {

    throw new Error(
        "Face root shell not activated"
    );

}


if (
    runtime.shell.shellId !==
    "mysticos-face-root-runtime"
) {

    throw new Error(
        "Invalid production face root shell id"
    );

}


if (
    runtime.composition.composition.shellId !==
    runtime.shell.shellId
) {

    throw new Error(
        "Root shell and visual composition are not bound"
    );

}


if (
    runtime.shell.worldSurface !==
    "LIVING_WORLD"
) {

    throw new Error(
        "Living World surface not preserved"
    );

}


if (
    !runtime.rootBound
) {

    throw new Error(
        "Root shell not bound"
    );

}


if (
    !runtime.worldBound
) {

    throw new Error(
        "World not bound"
    );

}


if (
    !runtime.worldPrimary
) {

    throw new Error(
        "World must remain primary"
    );

}


if (
    !runtime.composition.identityBound
    ||
    !runtime.composition.worldBound
    ||
    !runtime.composition.presenceBound
    ||
    !runtime.composition.statusBound
) {

    throw new Error(
        "Face visual composition bindings incomplete"
    );

}


if (
    runtime.constitutionBoundary !==
    "preserved"
) {

    throw new Error(
        "Activation constitution boundary violated"
    );

}


console.log(
    "MCK-FACE-009.1 Visible Face Root Activation Test PASS",
    runtime
);
