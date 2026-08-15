export type FaceStatusState =
    | "READY"
    | "OBSERVING"
    | "DEGRADED"
    | "CRITICAL"
    | "UNKNOWN";

export interface FaceStatusSurfaceContract {

    surfaceId: string;

    shellId: string;

    state: FaceStatusState;

    label: string;

    value: string;

    visible: boolean;

    constitutionBoundary:
        "preserved";

}
