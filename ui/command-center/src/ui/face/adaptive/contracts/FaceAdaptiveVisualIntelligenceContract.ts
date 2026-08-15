export type FaceAdaptiveVisualState =
    | "STABLE"
    | "RESPONSIVE"
    | "RESONATING"
    | "ATTENTIVE";


export type FaceAdaptiveVisualMode =
    | "PASSIVE"
    | "ADAPTIVE";


export interface FaceAdaptiveVisualIntelligenceContract {

    intelligenceId:
        string;

    source:
        "EXPERIENCE";

    target:
        "FACE";

    state:
        FaceAdaptiveVisualState;

    mode:
        FaceAdaptiveVisualMode;

    intensity:
        number;

    confidence:
        number;

    enabled:
        boolean;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}
