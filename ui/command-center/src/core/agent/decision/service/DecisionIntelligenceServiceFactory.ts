import type { DecisionIntelligenceService } from "./DecisionIntelligenceService";
import { DecisionIntelligenceServiceImpl } from "./DecisionIntelligenceServiceImpl";

export class DecisionIntelligenceServiceFactory {
    static create(): DecisionIntelligenceService {
        return new DecisionIntelligenceServiceImpl();
    }
}