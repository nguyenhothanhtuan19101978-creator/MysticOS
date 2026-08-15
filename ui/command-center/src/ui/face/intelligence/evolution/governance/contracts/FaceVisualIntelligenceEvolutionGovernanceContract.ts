import type {
    FaceVisualIntelligenceEvolutionIntegrationContract
} from "../../integration/contracts/FaceVisualIntelligenceEvolutionIntegrationContract";


export interface FaceVisualIntelligenceEvolutionGovernanceContract {

    governanceId:
        string;

    integrationId:
        string;

    intelligenceId:
        string;

    integration:
        FaceVisualIntelligenceEvolutionIntegrationContract;

    decision:
        "ALLOW";

    evolutionAuthorized:
        true;

    autonomousMutation:
        false;

    worldOverride:
        false;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}

