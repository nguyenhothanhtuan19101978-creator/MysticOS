import type {
    FaceVisualIntelligenceContract
} from "../../contracts/FaceVisualIntelligenceContract";


import type {
    FaceVisualMemoryRecordContract
} from "../../../memory/contracts/FaceVisualMemoryRecordContract";


export interface FaceVisualIntelligenceMemoryIntegrationContract {

    integrationId:
        string;

    intelligence:
        FaceVisualIntelligenceContract;

    memory:
        FaceVisualMemoryRecordContract;

    memoryBound:
        true;

    continuity:
        "PRESERVED";

    worldAuthority:
        "PRESERVED";

    constitutionBoundary:
        "preserved";

}
