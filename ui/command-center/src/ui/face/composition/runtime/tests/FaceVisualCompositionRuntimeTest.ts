import {
    createFaceVisualCompositionRuntime
} from "../FaceVisualCompositionRuntimeFactory";


const runtime =
    createFaceVisualCompositionRuntime(
        "mysticos-face-visual-runtime-test"
    );


if (
    runtime.compositionId !==
    "mysticos-face-visual-runtime-test"
) {
    throw new Error(
        "Invalid composition id"
    );
}


if (
    runtime.layers.length !==
    4
) {
    throw new Error(
        "Visual composition must contain four layers"
    );
}


if (
    !runtime.layers.some(
        layer =>
            layer.type === "IDENTITY"
    )
) {
    throw new Error(
        "Identity layer missing"
    );
}


if (
    !runtime.layers.some(
        layer =>
            layer.type === "WORLD"
    )
) {
    throw new Error(
        "World layer missing"
    );
}


if (
    !runtime.layers.some(
        layer =>
            layer.type === "PRESENCE"
    )
) {
    throw new Error(
        "Presence layer missing"
    );
}


if (
    !runtime.layers.some(
        layer =>
            layer.type === "STATUS"
    )
) {
    throw new Error(
        "Status layer missing"
    );
}


if (
    runtime.worldIsPrimary !==
    true
) {
    throw new Error(
        "World must remain primary"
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
    "MCK-FACE-002.2 Visual Composition Runtime Test PASS",
    runtime
);
