$target = "src/core/founder/intelligence/FounderCommandIntelligenceContinuityMemory.ts"

$content = @'
export interface FounderCommandContinuityMemory {

    commandId: string;

    memoryType:
        | "INTENT"
        | "DECISION"
        | "GOVERNANCE"
        | "LEARNING";

    content: string;

    timestamp: number;

}



export class FounderCommandIntelligenceContinuityMemory {


    static preserve(
        memory: FounderCommandContinuityMemory
    ): FounderCommandContinuityMemory {


        return {

            ...memory,

            timestamp:
                Date.now()

        };

    }

}
'@

Set-Content `
    -Path $target `
    -Value $content `
    -Encoding UTF8


Write-Host "MCK-FOUNDER-COMMAND-006.14 materialized"