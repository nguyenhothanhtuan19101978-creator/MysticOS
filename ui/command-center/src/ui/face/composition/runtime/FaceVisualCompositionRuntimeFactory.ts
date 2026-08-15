import type {
    FaceVisualCompositionContract
} from "../contracts/FaceVisualCompositionContract";


export function createFaceVisualCompositionRuntime(
    compositionId: string,
    shellId:
        string =
        "mysticos-face-root-runtime-test"
): FaceVisualCompositionContract {


    return {

        compositionId,

        shellId,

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

}
