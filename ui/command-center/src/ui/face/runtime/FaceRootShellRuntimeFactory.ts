import type {
    FaceRootShellContract
} from "../contracts/FaceRootShellContract";


import type {
    FaceRegionContract
} from "../contracts/FaceRegionContract";


export function createFaceRootShellRuntime(
    shellId: string
): FaceRootShellContract {


    const regions:
        FaceRegionContract[] =
    [

        {
            regionId:
                "mysticos-face-identity",

            type:
                "IDENTITY",

            visible:
                true,

            order:
                1
        },


        {
            regionId:
                "mysticos-face-world",

            type:
                "WORLD",

            visible:
                true,

            order:
                2
        },


        {
            regionId:
                "mysticos-face-presence",

            type:
                "PRESENCE",

            visible:
                true,

            order:
                3
        },


        {
            regionId:
                "mysticos-face-status",

            type:
                "STATUS",

            visible:
                true,

            order:
                4
        }

    ];


    return {

    shellId,

    shellType:
        "MYSTICOS_FACE_ROOT",

    regions,

    worldSurface:
        "LIVING_WORLD",

    constitutionBoundary:
        "preserved"

};

}
