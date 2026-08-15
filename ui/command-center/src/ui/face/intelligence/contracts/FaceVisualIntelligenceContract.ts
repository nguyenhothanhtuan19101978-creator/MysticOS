export type FaceVisualIntelligenceSource =
    | "VISUAL_MEMORY";

export type FaceVisualIntelligenceTarget =
    | "FACE";

export type FaceVisualIntelligenceState =
    | "ANALYZING"
    | "UNDERSTANDING"
    | "ADAPTING";

export interface FaceVisualIntelligenceContract {

    intelligenceId:
        string;

    source:
        FaceVisualIntelligenceSource;

    target:
        FaceVisualIntelligenceTarget;

    state:
        FaceVisualIntelligenceState;

    mode:
        "CONTINUITY";

    intensity:
        number;

    confidence:
        number;

    memoryContinuity:
        "PRESERVED";

    enabled:
        boolean;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}
