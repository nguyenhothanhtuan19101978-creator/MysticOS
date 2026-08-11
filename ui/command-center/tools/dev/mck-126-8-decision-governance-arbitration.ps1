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
export interface StrategicAwarenessInsightContext {

    insightId:
        string;

    confidence:
        number;

    evidence:
        string[];

}
'@ | Set-Content `
"$root/StrategicAwarenessInsightContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessArbitrationResult {

    decisionStatus:
        "ALLOW" | "REVIEW" | "DENY";

    governanceChecked:
        boolean;

    reason:
        string;

}
'@ | Set-Content `
"$root/StrategicAwarenessArbitrationResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessInsightContext
}
from "./StrategicAwarenessInsightContext";


import type {
    StrategicAwarenessArbitrationResult
}
from "./StrategicAwarenessArbitrationResult";


export interface StrategicAwarenessDecisionGovernanceArbitrationContract {


    arbitrate(
        insight:
            StrategicAwarenessInsightContext
    ):
        StrategicAwarenessArbitrationResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessDecisionGovernanceArbitrationContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessDecisionGovernanceArbitrationContract
}
from "./StrategicAwarenessDecisionGovernanceArbitrationContract";


import type {
    StrategicAwarenessInsightContext
}
from "./StrategicAwarenessInsightContext";


import type {
    StrategicAwarenessArbitrationResult
}
from "./StrategicAwarenessArbitrationResult";


export class StrategicAwarenessDecisionGovernanceArbitrationAdapter
implements StrategicAwarenessDecisionGovernanceArbitrationContract {


    arbitrate(
        insight:
            StrategicAwarenessInsightContext
    ):
        StrategicAwarenessArbitrationResult {


        if (
            insight.confidence >= 0.8 &&
            insight.evidence.length > 0
        ) {

            return {

                decisionStatus:
                    "ALLOW",

                governanceChecked:
                    true,

                reason:
                    "Evidence and confidence threshold satisfied"

            };

        }


        return {

            decisionStatus:
                "REVIEW",

            governanceChecked:
                true,

            reason:
                "Governance review required"

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessDecisionGovernanceArbitrationAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessDecisionGovernanceArbitrationAdapter
}
from "../StrategicAwarenessDecisionGovernanceArbitrationAdapter";


describe(
    "MCK-126.8 Strategic Awareness Decision Governance Arbitration",
    () => {


        it(
            "should authorize only through governance arbitration",
            () => {


                const adapter =
                    new StrategicAwarenessDecisionGovernanceArbitrationAdapter();


                const result =
                    adapter.arbitrate(
                        {

                            insightId:
                                "reasoning-insight-001",


                            confidence:
                                0.9,


                            evidence:
                                [
                                    "validated-memory-evidence"
                                ]

                        }
                    );


                expect(
                    result.decisionStatus
                )
                .toBe(
                    "ALLOW"
                );


                expect(
                    result.governanceChecked
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessDecisionGovernanceArbitration.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.8 DECISION GOVERNANCE ARBITRATION CREATED"
Write-Host "======================================================"