import type {
    DecisionEvidenceAdapter
} from "./DecisionEvidenceAdapter";

export interface DecisionEvidenceAdapterFactory {

    create(): DecisionEvidenceAdapter;

}