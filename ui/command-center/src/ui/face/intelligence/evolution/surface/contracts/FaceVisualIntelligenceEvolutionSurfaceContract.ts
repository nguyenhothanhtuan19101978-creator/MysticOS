import type {
    FaceVisualIntelligenceEvolutionGovernanceContract
} from "../../governance/contracts/FaceVisualIntelligenceEvolutionGovernanceContract";

import type {
    FaceVisualIntelligenceEvolutionState,
    FaceVisualIntelligenceEvolutionMode
} from "../../contracts/FaceVisualIntelligenceEvolutionContract";


export interface FaceVisualIntelligenceEvolutionSurfaceContract {

    surfaceId:
        string;

    governance:
        FaceVisualIntelligenceEvolutionGovernanceContract;

    state:
        FaceVisualIntelligenceEvolutionState;

    mode:
        FaceVisualIntelligenceEvolutionMode;

    intensity:
        number;

    confidence:
        number;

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
