import { DecisionIntelligenceCommandHandler } from "./DecisionIntelligenceCommandHandler";

export class DecisionIntelligenceCommandHandlerFactory {
    static create(): DecisionIntelligenceCommandHandler {
        return new DecisionIntelligenceCommandHandler();
    }
}