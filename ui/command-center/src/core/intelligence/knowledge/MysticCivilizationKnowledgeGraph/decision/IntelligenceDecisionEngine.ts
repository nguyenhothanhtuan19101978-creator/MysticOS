import type { DecisionRecommendation } from "./DecisionRecommendation";

export interface CivilizationDecisionContext {
    subject: string;
    insight: string;
    risk: string;
}

export class IntelligenceDecisionEngine {
    evaluate(context: CivilizationDecisionContext): DecisionRecommendation {
        if (context.risk) {
            return { action: "validate affected modules", priority: "high" };
        }

        return { action: "observe", priority: "low" };
    }
}