import type {
    FaceVisualIntelligenceGovernanceBoundaryContract
} from "../contracts/FaceVisualIntelligenceGovernanceBoundaryContract";


export function createFaceVisualIntelligenceGovernanceBoundary(
    governanceId: string,
    intelligenceId: string
): FaceVisualIntelligenceGovernanceBoundaryContract {

    return {

        governanceId,

        intelligenceId,

        decision:
            "ALLOW",

        worldAuthority:
            "PRESERVED",

        constitutionBoundary:
            "preserved",

        autonomousMutation:
            false,

        worldOverride:
            false

    };

}
