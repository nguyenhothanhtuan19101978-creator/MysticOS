import type {
    DecisionEvidenceIntelligenceContract
} from "./DecisionEvidenceIntelligenceContract";


export interface DecisionEvidenceRuntimeBridgeContract {


    bridge(
        evidence:
            DecisionEvidenceIntelligenceContract
    ):
        DecisionEvidenceIntelligenceContract;


}