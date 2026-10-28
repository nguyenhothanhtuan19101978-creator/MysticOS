import type {
    FaceInteractionContract
} from "../contracts/FaceInteractionContract";


export function createFaceInteractionRuntime(
    interactionId: string
): FaceInteractionContract {

    return {

        interactionId,

        source:
            "WORLD",

        target:
            "PRESENCE",

        type:
            "OBSERVE",

        enabled:
            true,

        propagation:
            "FACE",

        worldAuthority:
            "PRESERVED",

        constitutionBoundary:
            "preserved"

    };

}