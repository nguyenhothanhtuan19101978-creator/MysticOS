$target = "src/core/founder/intelligence/FounderCommandIntelligenceEvolutionMemory.ts"

$content = @'
export interface FounderCommandEvolutionMemory {

    commandId: string;

    history: string[];

    lastEvolution: string;

    timestamp: number;

}



export class FounderCommandIntelligenceEvolutionMemory {


    static remember(
        commandId: string,
        evolution: string[]
    ): FounderCommandEvolutionMemory {


        return {

            commandId,

            history:
                evolution,

            lastEvolution:
                evolution[evolution.length - 1] ?? "INITIAL",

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

Write-Host "MCK-FOUNDER-COMMAND-006.26 materialized"