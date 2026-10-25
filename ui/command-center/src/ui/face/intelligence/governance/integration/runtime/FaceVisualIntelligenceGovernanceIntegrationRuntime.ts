import type {
    FaceVisualIntelligenceGovernanceIntegrationContract
} from "../contracts/FaceVisualIntelligenceGovernanceIntegrationContract";


import {
    createFaceVisualIntelligenceGovernanceBoundary
} from "../../runtime/FaceVisualIntelligenceGovernanceBoundaryRuntime";


export function createFaceVisualIntelligenceGovernanceIntegration(
    integrationId: string,
    intelligenceId: string
): FaceVisualIntelligenceGovernanceIntegrationContract {

    const governance =
        createFaceVisualIntelligenceGovernanceBoundary(
            "mysticos-face-visual-intelligence-governance",
            intelligenceId
        );


    return {

        integrationId,

        intelligenceId,

        governance,

        governanceBound:
            true,

        worldAuthority:
            governance.worldAuthority,

        constitutionBoundary:
            governance.constitutionBoundary

    };

}
