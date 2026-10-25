export type FaceVisualIntelligenceGovernanceDecision =
    | "ALLOW"
    | "LIMIT"
    | "BLOCK";


export interface FaceVisualIntelligenceGovernanceBoundaryContract {

    governanceId:
        string;

    intelligenceId:
        string;

    decision:
        FaceVisualIntelligenceGovernanceDecision;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

    autonomousMutation:
        false;

    worldOverride:
        false;

}
