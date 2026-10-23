import type {
    DecisionGovernanceAdapter
} from "./DecisionGovernanceAdapter";

export interface DecisionGovernanceAdapterFactory {

    create(): DecisionGovernanceAdapter;

}