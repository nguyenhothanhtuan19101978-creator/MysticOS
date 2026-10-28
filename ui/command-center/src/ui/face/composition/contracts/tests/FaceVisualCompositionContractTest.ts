import type {
    FaceVisualCompositionContract
} from "../FaceVisualCompositionContract";


const composition:
    FaceVisualCompositionContract = {

    compositionId:
        "mysticos-face-visual-composition",

    shellId:
        "mysticos-face-root-runtime-test",

    layers: [

        {
            layerId:
                "mysticos-face-identity",

            type:
                "IDENTITY",

            zIndex:
                40,

            position:
                "FIXED",

            pointerEvents:
                "AUTO"

        },

        {
            layerId:
                "mysticos-face-world",

            type:
                "WORLD",

            zIndex:
                10,

            position:
                "ABSOLUTE",

            pointerEvents:
                "AUTO"

        },

        {
            layerId:
                "mysticos-face-presence",

            type:
                "PRESENCE",

            zIndex:
                30,

            position:
                "ABSOLUTE",

            pointerEvents:
                "NONE"

        },

        {
            layerId:
                "mysticos-face-status",

            type:
                "STATUS",

            zIndex:
                50,

            position:
                "FIXED",

            pointerEvents:
                "AUTO"

        }

    ],

    worldIsPrimary:
        true,

    constitutionBoundary:
        "preserved"

};


if (
    composition.worldIsPrimary !== true
) {
    throw new Error(
        "World surface must remain primary"
    );
}


if (
    composition.layers.length !== 4
) {
    throw new Error(
        "Face composition must contain four visual layers"
    );
}


const world =
    composition.layers.find(
        layer =>
            layer.type === "WORLD"
    );


if (!world) {
    throw new Error(
        "World layer missing"
    );
}


if (
    world.zIndex >=
    composition.layers.find(
        layer =>
            layer.type === "STATUS"
    )!.zIndex
) {
    throw new Error(
        "World layer must remain beneath status overlay"
    );
}


if (
    composition.constitutionBoundary !==
    "preserved"
) {
    throw new Error(
        "Constitution boundary violated"
    );
}


console.log(
    "MCK-FACE-002.1 Visual Composition Contract Test PASS",
    composition
);
