export type FaceVisualLayerType =
    | "IDENTITY"
    | "WORLD"
    | "PRESENCE"
    | "STATUS";


export interface FaceVisualLayerContract {

    layerId: string;

    type: FaceVisualLayerType;

    zIndex: number;

    position:
        "FIXED"
        |
        "ABSOLUTE"
        |
        "FLOW";

    pointerEvents:
        "AUTO"
        |
        "NONE";

}


export interface FaceVisualCompositionContract {

    compositionId: string;

    shellId: string;

    layers:
        FaceVisualLayerContract[];

    worldIsPrimary:
        true;

    constitutionBoundary:
        "preserved";

}
