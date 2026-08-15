import type {
    FaceVisualMemoryRecordContract
} from "../../contracts/FaceVisualMemoryRecordContract";


export interface FaceVisualContinuityIntegrationContract {

    integrationId:
        string;

    memory:
        FaceVisualMemoryRecordContract;

    continuity:
        "PRESERVED";

    surfaceReady:
        boolean;

    adaptiveState:
        "CONTINUOUS";

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}
