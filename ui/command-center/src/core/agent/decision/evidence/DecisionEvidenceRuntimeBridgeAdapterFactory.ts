import type {
    DecisionEvidenceRuntimeBridgeAdapter
} from "./DecisionEvidenceRuntimeBridgeAdapter";

import {
    DecisionEvidenceRuntimeBridgeAdapterImpl
} from "./DecisionEvidenceRuntimeBridgeAdapterImpl";


export class DecisionEvidenceRuntimeBridgeAdapterFactory {


    static create():
        DecisionEvidenceRuntimeBridgeAdapter {


        return new DecisionEvidenceRuntimeBridgeAdapterImpl();


    }


}