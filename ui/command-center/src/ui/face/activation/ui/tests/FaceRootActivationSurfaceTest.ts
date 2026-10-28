import {
    createFaceRootActivationRuntime
} from "../../runtime/FaceRootActivationRuntimeFactory";


const activation =
    createFaceRootActivationRuntime(
        "mysticos-face-root-activation"
    );


if (
    activation.rootBound !==
    true
) {

    throw new Error(
        "Face root activation boundary is not bound"
    );

}


if (
    activation.worldBound !==
    true
) {

    throw new Error(
        "Face world activation boundary is not bound"
    );

}


if (
    activation.worldPrimary !==
    true
) {

    throw new Error(
        "Living World must remain primary"
    );

}


if (
    activation.shell.shellId !==
    "mysticos-face-root-runtime"
) {

    throw new Error(
        "Actual Face root shell binding is invalid"
    );

}


if (
    activation.composition.composition.shellId !==
    activation.shell.shellId
) {

    throw new Error(
        "Actual UI composition is not bound to Face root"
    );

}


if (
    activation.composition.composition.compositionId !==
    "mysticos-face-visual-composition"
) {

    throw new Error(
        "Actual visual composition binding is invalid"
    );

}


if (
    activation.constitutionBoundary !==
    "preserved"
) {

    throw new Error(
        "Actual UI activation violated Constitution boundary"
    );

}


console.log(
    "MCK-FACE-009.2 Actual UI Activation Boundary Test PASS"
);
