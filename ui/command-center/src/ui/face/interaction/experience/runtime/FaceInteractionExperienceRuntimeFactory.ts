import type {
    FaceInteractionExperienceContract
} from "../contracts/FaceInteractionExperienceContract";


export function createFaceInteractionExperienceRuntime(
    experienceId: string
): FaceInteractionExperienceContract {

    return {

        experienceId,

        interactionId:
            "mysticos-face-interaction-runtime",

        source:
            "WORLD",

        target:
            "PRESENCE",

        trigger:
            "OBSERVE",

        response:
            "RESONATE",

        intensity:
            0.75,

        enabled:
            true,

        worldAuthority:
            "PRESERVED",

        constitutionBoundary:
            "preserved"

    };

}
