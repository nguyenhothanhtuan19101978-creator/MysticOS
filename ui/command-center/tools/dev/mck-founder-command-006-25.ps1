$target = "src/core/founder/intelligence/FounderCommandIntelligenceEvolutionEvidence.ts"

$content = @'
export interface FounderCommandEvolutionEvidence {

    commandId: string;

    direction: string;

    executed: boolean;

    evidenceType: string;

    timestamp: number;

}



export class FounderCommandIntelligenceEvolutionEvidence {


    static record(
        commandId: string,
        direction: string,
        executed: boolean
    ): FounderCommandEvolutionEvidence {


        return {

            commandId,

            direction,

            executed,

            evidenceType:
                "FOUNDER_COMMAND_EVOLUTION",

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

Write-Host "MCK-FOUNDER-COMMAND-006.25 materialized"