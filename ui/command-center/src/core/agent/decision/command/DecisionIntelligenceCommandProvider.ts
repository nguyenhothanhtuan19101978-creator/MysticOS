import { DecisionIntelligenceCommandRegistry } from "./DecisionIntelligenceCommandRegistry";

export class DecisionIntelligenceCommandProvider {
    private readonly handler =
        DecisionIntelligenceCommandRegistry.createHandler();

    execute() {
        return this.handler.handle();
    }
}
