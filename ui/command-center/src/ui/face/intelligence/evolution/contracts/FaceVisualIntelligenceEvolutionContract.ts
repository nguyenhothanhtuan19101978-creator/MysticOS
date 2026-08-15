export type FaceVisualIntelligenceEvolutionMode =
    | "STABLE"
    | "ADAPTIVE"
    | "EVOLVING";


export type FaceVisualIntelligenceEvolutionState =
    | "OBSERVING"
    | "LEARNING"
    | "INTEGRATING"
    | "EVOLVED";


export interface FaceVisualIntelligenceEvolutionContract {

    evolutionId:
        string;

    intelligenceId:
        string;

    mode:
        FaceVisualIntelligenceEvolutionMode;

    state:
        FaceVisualIntelligenceEvolutionState;

    intensity:
        number;

    confidence:
        number;

    enabled:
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
