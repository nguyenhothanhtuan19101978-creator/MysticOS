export type FaceInteractionExperienceResponse =
    | "NONE"
    | "HIGHLIGHT"
    | "RESONATE"
    | "TRANSITION";


export interface FaceInteractionExperienceContract {

    experienceId: string;

    interactionId: string;

    source:
        "WORLD";

    target:
        "PRESENCE";

    trigger:
        "OBSERVE";

    response:
        FaceInteractionExperienceResponse;

    intensity:
        number;

    enabled:
        boolean;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}
