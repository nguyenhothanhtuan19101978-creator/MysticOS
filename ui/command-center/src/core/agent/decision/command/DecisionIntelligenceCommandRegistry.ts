import { DecisionIntelligenceCommandHandlerFactory } from "./DecisionIntelligenceCommandHandlerFactory";

export class DecisionIntelligenceCommandRegistry {
    static createHandler() {
        return DecisionIntelligenceCommandHandlerFactory.create();
    }
}