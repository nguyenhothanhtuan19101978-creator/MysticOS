import type {
    FaceVisualIntelligenceEvolutionSurfaceContract
} from "../../contracts/FaceVisualIntelligenceEvolutionSurfaceContract";


export interface FaceVisualIntelligenceEvolutionSurfaceRuntimeIntegrationContract {

    integrationId:
        string;

    surface:
        FaceVisualIntelligenceEvolutionSurfaceContract;

    surfaceBound:
        true;

    governanceBound:
        true;

    evolutionBound:
        true;

    visible:
        true;

    active:
        true;

    evolutionAuthorized:
        true;

    autonomousMutation:
        false;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}

