import type {
    CouncilWorkResult,
} from "../../../src/core/council/work/CouncilWorkContract";

import { RecommendationEvidenceConnector } from "./RecommendationEvidenceConnector";
import { RecommendationEngine } from "./RecommendationEngine";


export class RecommendationRunner {

    async run(
        councilWorkResult: CouncilWorkResult,
    ) {

        const evidence =
            new RecommendationEvidenceConnector()
                .connect(councilWorkResult);

        const recommendations =
            new RecommendationEngine()
                .analyze(evidence.evidence);

        return {
            evidence,
            recommendations,
            authority: "FOUNDER_DECISION_REQUIRED",
        };
    }
}