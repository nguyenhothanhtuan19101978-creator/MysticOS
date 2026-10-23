
 // src/core/governance-intelligence/IntelligenceEngine.ts

import { RiskDetector } from "./RiskDetector";
import { GovernancePredictor } from "./GovernancePredictor";

export interface IntelligenceMetric {
    score: number;
}

export class IntelligenceEngine {
    private riskDetector: RiskDetector;
    private predictor: GovernancePredictor;

    constructor() {
        this.riskDetector = new RiskDetector();
        this.predictor = new GovernancePredictor();
    }

    analyze(
        history: unknown[],
        metrics: IntelligenceMetric[]
    ) {
        return {
            prediction: this.predictor.predict(history),
            risk: this.riskDetector.detect(metrics),
            timestamp: Date.now()
        };
    }
}
