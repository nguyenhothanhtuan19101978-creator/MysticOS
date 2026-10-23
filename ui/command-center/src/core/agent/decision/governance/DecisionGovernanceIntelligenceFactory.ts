import type { DecisionGovernanceIntelligence } from "./DecisionGovernanceIntelligence";

export interface DecisionGovernanceIntelligenceFactory {
    create(): DecisionGovernanceIntelligence;
}