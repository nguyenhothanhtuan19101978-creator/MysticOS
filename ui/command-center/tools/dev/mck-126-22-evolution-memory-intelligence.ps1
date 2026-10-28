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
export interface StrategicAwarenessEvolutionMemoryRecord {

    memoryId:
        string;

    auditId:
        string;

    decisionId:
        string;

    learningSignals:
        string[];

    recordedAt:
        string;

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionMemoryRecord.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessEvolutionMemoryContext {

    auditId:
        string;

    decisionId:
        string;

    historicalSignals:
        string[];

    governanceEvidence:
        string[];

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionMemoryContext.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionMemoryContext
}
from "./StrategicAwarenessEvolutionMemoryContext";


import type {
    StrategicAwarenessEvolutionMemoryRecord
}
from "./StrategicAwarenessEvolutionMemoryRecord";


export interface StrategicAwarenessEvolutionMemoryContract {


    recordMemory(
        context:
            StrategicAwarenessEvolutionMemoryContext
    ):
        StrategicAwarenessEvolutionMemoryRecord;


}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionMemoryContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionMemoryContract
}
from "./StrategicAwarenessEvolutionMemoryContract";


import type {
    StrategicAwarenessEvolutionMemoryContext
}
from "./StrategicAwarenessEvolutionMemoryContext";


import type {
    StrategicAwarenessEvolutionMemoryRecord
}
from "./StrategicAwarenessEvolutionMemoryRecord";


export class StrategicAwarenessEvolutionMemoryAdapter
implements StrategicAwarenessEvolutionMemoryContract {


    recordMemory(
        context:
            StrategicAwarenessEvolutionMemoryContext
    ):
        StrategicAwarenessEvolutionMemoryRecord {


        return {


            memoryId:
                "evolution-memory-001",


            auditId:
                context.auditId,


            decisionId:
                context.decisionId,


            learningSignals:
                [
                    ...context.historicalSignals,
                    ...context.governanceEvidence
                ],


            recordedAt:
                new Date().toISOString()

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionMemoryAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionMemoryAdapter
}
from "../StrategicAwarenessEvolutionMemoryAdapter";


describe(
    "MCK-126.22 Evolution Memory Intelligence",
    () => {


        it(
            "should preserve evolution learning without becoming authority",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionMemoryAdapter();



                const result =
                    adapter.recordMemory({

                        auditId:
                            "audit-001",


                        decisionId:
                            "decision-001",


                        historicalSignals:
                            [
                                "historical-evolution"
                            ],


                        governanceEvidence:
                            [
                                "governance-proof"
                            ]

                    });



                expect(
                    result.auditId
                )
                .toBe(
                    "audit-001"
                );


                expect(
                    result.learningSignals.length
                )
                .toBe(2);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessEvolutionMemoryIntelligence.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.22 EVOLUTION MEMORY INTELLIGENCE CREATED"
Write-Host "======================================================"