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
export interface StrategicAwarenessEvolutionAuditContext {

    ledgerId:
        string;

    decisionId:
        string;

    evidence:
        string[];

    historicalSignals:
        string[];

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionAuditContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessEvolutionAuditResult {

    auditId:
        string;

    integrityStatus:
        "VALID"
        |
        "WARNING";

    evidenceCount:
        number;

    requiresGovernanceReview:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionAuditResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionAuditContext
}
from "./StrategicAwarenessEvolutionAuditContext";


import type {
    StrategicAwarenessEvolutionAuditResult
}
from "./StrategicAwarenessEvolutionAuditResult";


export interface StrategicAwarenessEvolutionAuditIntelligenceContract {


    analyzeAudit(
        context:
            StrategicAwarenessEvolutionAuditContext
    ):
        StrategicAwarenessEvolutionAuditResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionAuditIntelligenceContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionAuditIntelligenceContract
}
from "./StrategicAwarenessEvolutionAuditIntelligenceContract";


import type {
    StrategicAwarenessEvolutionAuditContext
}
from "./StrategicAwarenessEvolutionAuditContext";


import type {
    StrategicAwarenessEvolutionAuditResult
}
from "./StrategicAwarenessEvolutionAuditResult";


export class StrategicAwarenessEvolutionAuditIntelligenceAdapter
implements StrategicAwarenessEvolutionAuditIntelligenceContract {


    analyzeAudit(
        context:
            StrategicAwarenessEvolutionAuditContext
    ):
        StrategicAwarenessEvolutionAuditResult {


        const validEvidence =
            context.evidence.length > 0;


        return {


            auditId:
                "evolution-audit-intelligence-001",


            integrityStatus:
                validEvidence
                    ? "VALID"
                    : "WARNING",


            evidenceCount:
                context.evidence.length,


            requiresGovernanceReview:
                true

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionAuditIntelligenceAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionAuditIntelligenceAdapter
}
from "../StrategicAwarenessEvolutionAuditIntelligenceAdapter";


describe(
    "MCK-126.21 Evolution Audit Intelligence",
    () => {


        it(
            "should analyze evolution history without becoming authority",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionAuditIntelligenceAdapter();



                const result =
                    adapter.analyzeAudit({

                        ledgerId:
                            "ledger-001",


                        decisionId:
                            "council-decision-001",


                        evidence:
                            [
                                "decision-evidence"
                            ],


                        historicalSignals:
                            [
                                "evolution-history"
                            ]

                    });



                expect(
                    result.integrityStatus
                )
                .toBe(
                    "VALID"
                );


                expect(
                    result.requiresGovernanceReview
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessEvolutionAuditIntelligence.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.21 EVOLUTION AUDIT INTELLIGENCE CREATED"
Write-Host "======================================================"