import type {
    DecisionEvidenceIntelligenceContract
} from "./DecisionEvidenceIntelligenceContract";

import type {
    DecisionEvidenceRuntimeBridgeAdapter
} from "./DecisionEvidenceRuntimeBridgeAdapter";


export class DecisionEvidenceRuntimeBridgeAdapterImpl
    implements DecisionEvidenceRuntimeBridgeAdapter {


    bridge(
        evidence:
            DecisionEvidenceIntelligenceContract
    ):
        DecisionEvidenceIntelligenceContract {


        return evidence;


    }


}