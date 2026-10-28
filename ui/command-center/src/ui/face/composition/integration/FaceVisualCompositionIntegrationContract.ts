import type {
    FaceVisualCompositionContract
} from "../contracts/FaceVisualCompositionContract";


export interface FaceVisualCompositionIntegrationContract {

    integrationId:
        string;

    composition:
        FaceVisualCompositionContract;

    identityBound:
        true;

    worldBound:
        true;

    presenceBound:
        true;

    statusBound:
        true;

    constitutionBoundary:
        "preserved";

}
