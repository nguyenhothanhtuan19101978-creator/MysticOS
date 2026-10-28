export type FaceVisualMemoryState =
    | "NEW"
    | "CONTINUOUS"
    | "RESTORED"
    | "STALE";


export type FaceVisualMemorySource =
    | "EXPERIENCE"
    | "ADAPTIVE_VISUAL";


export interface FaceVisualMemoryRecordContract {

    memoryId:
        string;

    source:
        FaceVisualMemorySource;

    surfaceId:
        "mysticos-face-presence";

    state:
        FaceVisualMemoryState;

    intensity:
        number;

    confidence:
        number;

    timestamp:
        number;

    enabled:
        boolean;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}
