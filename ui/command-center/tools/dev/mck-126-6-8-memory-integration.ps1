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
export interface StrategicAwarenessMemoryRecord {

    memoryId: string;

    awarenessId: string;

    governanceDecision:
        "ALLOW" | "REVIEW" | "DENY";

    evidence:
        string[];

    confidence:
        number;

    createdAt:
        string;

}
'@ | Set-Content `
"$root/StrategicAwarenessMemoryRecord.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessMemoryRecord
}
from "./StrategicAwarenessMemoryRecord";


export interface StrategicAwarenessMemoryContract {


    store(
        record:
            StrategicAwarenessMemoryRecord
    ):
        StrategicAwarenessMemoryRecord;


}
'@ | Set-Content `
"$root/StrategicAwarenessMemoryContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessMemoryRecord
}
from "./StrategicAwarenessMemoryRecord";


import type {
    StrategicAwarenessMemoryContract
}
from "./StrategicAwarenessMemoryContract";


export class StrategicAwarenessMemoryAdapter
implements StrategicAwarenessMemoryContract {


    store(
        record:
            StrategicAwarenessMemoryRecord
    ):
        StrategicAwarenessMemoryRecord {


        return {

            memoryId:
                record.memoryId,


            awarenessId:
                record.awarenessId,


            governanceDecision:
                record.governanceDecision,


            evidence:
                record.evidence,


            confidence:
                record.confidence,


            createdAt:
                record.createdAt

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessMemoryAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessMemoryAdapter
}
from "../StrategicAwarenessMemoryAdapter";


describe(
    "MCK-126.6.8 Strategic Awareness Memory Integration",
    () => {


        it(
            "should preserve governance evidence in memory",
            () => {


                const adapter =
                    new StrategicAwarenessMemoryAdapter();


                const memory =
                    adapter.store(
                        {

                            memoryId:
                                "memory-strategic-awareness-001",


                            awarenessId:
                                "strategic-awareness-runtime",


                            governanceDecision:
                                "ALLOW",


                            evidence:
                                [
                                    "governance-approved"
                                ],


                            confidence:
                                1,


                            createdAt:
                                new Date().toISOString()

                        }
                    );


                expect(
                    memory.governanceDecision
                )
                .toBe(
                    "ALLOW"
                );


                expect(
                    memory.evidence[0]
                )
                .toBe(
                    "governance-approved"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessMemoryIntegration.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.6.8 MEMORY INTEGRATION CREATED"
Write-Host "======================================================"