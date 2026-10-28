import type {
    FaceVisualIntelligenceEvolutionContract
} from "../../contracts/FaceVisualIntelligenceEvolutionContract";


export interface FaceVisualIntelligenceEvolutionIntegrationContract {

    integrationId:
        string;

    intelligenceId:
        string;

    evolution:
        FaceVisualIntelligenceEvolutionContract;

    intelligenceBound:
        true;

    evolutionBound:
        true;

    governanceRequired:
        true;

    autonomousMutation:
        false;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}


