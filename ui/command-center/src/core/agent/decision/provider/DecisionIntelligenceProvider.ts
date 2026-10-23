import { DecisionIntelligenceConsumerFactory } from "../consumer/DecisionIntelligenceConsumerFactory";

export class DecisionIntelligenceProvider {
    private readonly consumer =
        DecisionIntelligenceConsumerFactory.create();

    getState() {
        return this.consumer.observe();
    }
}