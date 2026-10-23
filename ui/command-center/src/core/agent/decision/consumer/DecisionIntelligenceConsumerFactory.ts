import { DecisionIntelligenceConsumer } from "./DecisionIntelligenceConsumer";

export class DecisionIntelligenceConsumerFactory {
    static create(): DecisionIntelligenceConsumer {
        return new DecisionIntelligenceConsumer();
    }
}