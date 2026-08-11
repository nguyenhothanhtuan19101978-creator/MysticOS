import type {
    StrategicAwarenessDecisionEvidenceLedgerContract
}
from "./StrategicAwarenessDecisionEvidenceLedgerContract";


import type {
    StrategicAwarenessDecisionEvidenceLedger
}
from "./StrategicAwarenessDecisionEvidenceLedger";


export class StrategicAwarenessDecisionEvidenceLedgerAdapter
implements StrategicAwarenessDecisionEvidenceLedgerContract {


    recordEvidence(
        decisionId:
            string,

        evidence:
            string[]

    ):
        StrategicAwarenessDecisionEvidenceLedger {


        return {

            ledgerId:
                "decision-evidence-ledger-001",

            decisionId,

            evidence,

            recordedAt:
                new Date().toISOString()

        };

    }

}
