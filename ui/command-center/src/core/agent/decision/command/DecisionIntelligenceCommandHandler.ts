import { DecisionIntelligenceCommandFactory } from "./DecisionIntelligenceCommandFactory";

export class DecisionIntelligenceCommandHandler {
    private readonly command =
        DecisionIntelligenceCommandFactory.create();

    handle() {
        return this.command.execute();
    }
}