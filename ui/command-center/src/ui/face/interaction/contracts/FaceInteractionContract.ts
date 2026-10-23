export type FaceInteractionSource =
    | "IDENTITY"
    | "WORLD"
    | "PRESENCE"
    | "STATUS";


export type FaceInteractionTarget =
    | "IDENTITY"
    | "WORLD"
    | "PRESENCE"
    | "STATUS";


export type FaceInteractionType =
    | "FOCUS"
    | "SELECT"
    | "ACTIVATE"
    | "OBSERVE"
    | "NAVIGATE";


export interface FaceInteractionContract {

    interactionId:
        string;

    source:
        FaceInteractionSource;

    target:
        FaceInteractionTarget;

    type:
        FaceInteractionType;

    enabled:
        boolean;

    propagation:
        "LOCAL"
        |
        "FACE";

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}
