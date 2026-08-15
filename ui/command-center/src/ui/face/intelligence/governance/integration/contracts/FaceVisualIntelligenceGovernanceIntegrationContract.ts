import type {
    FaceVisualIntelligenceGovernanceBoundaryContract
} from "../../contracts/FaceVisualIntelligenceGovernanceBoundaryContract";


export interface FaceVisualIntelligenceGovernanceIntegrationContract {

    integrationId:
        string;

    intelligenceId:
        string;

    governance:
        FaceVisualIntelligenceGovernanceBoundaryContract;

    governanceBound:
        true;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}
