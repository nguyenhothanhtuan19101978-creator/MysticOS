import type {
    StrategicAwarenessDecisionEvidenceLedger
}
from "./StrategicAwarenessDecisionEvidenceLedger";


export interface StrategicAwarenessDecisionEvidenceLedgerContract {


    recordEvidence(
        decisionId:
            string,

        evidence:
            string[]

    ):
        StrategicAwarenessDecisionEvidenceLedger;


}
