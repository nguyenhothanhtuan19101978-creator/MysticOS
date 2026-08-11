$ErrorActionPreference = "Stop"

$root = "src/core/world/constitution/strategic-awareness"
$testRoot = "$root/tests"

New-Item `
    $root `
    -ItemType Directory `
    -Force | Out-Null

New-Item `
    $testRoot `
    -ItemType Directory `
    -Force | Out-Null



@'
export interface StrategicAwarenessDecisionEvidenceLedger {

    ledgerId:
        string;

    decisionId:
        string;

    evidence:
        string[];

    recordedAt:
        string;

}
'@ | Set-Content `
"$root/StrategicAwarenessDecisionEvidenceLedger.ts" `
-Encoding UTF8



@'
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
'@ | Set-Content `
"$root/StrategicAwarenessDecisionEvidenceLedgerContract.ts" `
-Encoding UTF8



@'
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
'@ | Set-Content `
"$root/StrategicAwarenessDecisionEvidenceLedgerAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessDecisionEvidenceLedgerAdapter
}
from "../StrategicAwarenessDecisionEvidenceLedgerAdapter";


describe(
    "MCK-126.20 Decision Evidence Ledger",
    () => {


        it(
            "should record constitutional decision evidence without becoming authority",
            () => {


                const adapter =
                    new StrategicAwarenessDecisionEvidenceLedgerAdapter();


                const ledger =
                    adapter.recordEvidence(

                        "council-decision-001",

                        [
                            "review-evidence",
                            "decision-intelligence"
                        ]

                    );



                expect(
                    ledger.decisionId
                )
                .toBe(
                    "council-decision-001"
                );


                expect(
                    ledger.evidence.length
                )
                .toBe(2);



            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessDecisionEvidenceLedger.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.20 DECISION EVIDENCE LEDGER CREATED"
Write-Host "======================================================"