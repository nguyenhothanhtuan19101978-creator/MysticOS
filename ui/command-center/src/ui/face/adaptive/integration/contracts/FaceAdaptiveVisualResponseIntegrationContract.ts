import type {
    FaceAdaptiveVisualIntelligenceContract
} from "../../contracts/FaceAdaptiveVisualIntelligenceContract";


export interface FaceAdaptiveVisualResponseIntegrationContract {

    integrationId:
        string;

    intelligence:
        FaceAdaptiveVisualIntelligenceContract;

    response:
        "RESONATE";

    responseIntensity:
        number;

    responseConfidence:
        number;

    enabled:
        boolean;

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}
