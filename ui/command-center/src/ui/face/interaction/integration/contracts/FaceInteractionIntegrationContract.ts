import type {
    FaceInteractionContract
} from "../../contracts/FaceInteractionContract";


export interface FaceInteractionIntegrationContract {

    integrationId:
        string;

    interaction:
        FaceInteractionContract;

    sourceBound:
        boolean;

    targetBound:
        boolean;

    runtimeBound:
        boolean;

    visualCompositionBound:
        boolean;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}
