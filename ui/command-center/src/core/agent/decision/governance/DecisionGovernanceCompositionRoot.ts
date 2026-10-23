import type { DecisionGovernanceIntelligence } from "./DecisionGovernanceIntelligence";
import type { DecisionGovernanceIntelligenceFactory } from "./DecisionGovernanceIntelligenceFactory";

export class DecisionGovernanceCompositionRoot {

    private readonly factory:
        DecisionGovernanceIntelligenceFactory;

    constructor(
        factory: DecisionGovernanceIntelligenceFactory,
    ) {
        this.factory = factory;
    }

    build(): DecisionGovernanceIntelligence {

        return this.factory.create();

    }

}