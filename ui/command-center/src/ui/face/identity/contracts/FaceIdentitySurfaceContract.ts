export type FaceIdentitySurfaceState =
    | "visible"
    | "observing";

export interface FaceIdentitySurfaceContract {

    surfaceId: string;

    shellId: string;

    title: string;

    subtitle: string;

    state: FaceIdentitySurfaceState;

    constitutionBoundary:
        "preserved"
        | "violated";
}
