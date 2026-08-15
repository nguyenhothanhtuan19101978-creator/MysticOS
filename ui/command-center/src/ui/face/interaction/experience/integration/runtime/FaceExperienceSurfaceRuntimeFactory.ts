import type {
    FaceExperienceVisualResponseContract
} from "../contracts/FaceExperienceVisualResponseContract";


import {
    FaceExperienceVisualResponseProvider
} from "../FaceExperienceVisualResponseProvider";


export interface FaceExperienceSurfaceRuntimeContract {

    runtimeId: string;

    surfaceId:
        "mysticos-face-presence";

    response:
        FaceExperienceVisualResponseContract;

    visible:
        boolean;

    active:
        boolean;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}


export function createFaceExperienceSurfaceRuntime(
    runtimeId: string
): FaceExperienceSurfaceRuntimeContract {

    const provider =
        new FaceExperienceVisualResponseProvider();


    const response =
        provider.provide(

            "mysticos-face-experience-response-runtime",

            "mysticos-face-interaction-experience-runtime",

            "mysticos-face-interaction-runtime",

            0.75

        );


    return {

        runtimeId,

        surfaceId:
            "mysticos-face-presence",

        response,

        visible:
            true,

        active:
            response.enabled,

        worldAuthority:
            "PRESERVED",

        constitutionBoundary:
            "preserved"

    };

}
