import type {
    FaceRootShellContract
} from "../../contracts/FaceRootShellContract";


import type {
    FaceVisualCompositionIntegrationContract
} from "../../composition/integration/FaceVisualCompositionIntegrationContract";


export interface FaceRootActivationContract {

    activationId:
        string;

    shell:
        FaceRootShellContract;

    composition:
        FaceVisualCompositionIntegrationContract;

    rootBound:
        true;

    worldBound:
        true;

    worldPrimary:
        true;

    constitutionBoundary:
        "preserved";

}
