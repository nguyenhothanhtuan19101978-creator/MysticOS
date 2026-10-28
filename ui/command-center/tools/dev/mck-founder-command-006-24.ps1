$target = "src/core/founder/intelligence/FounderCommandIntelligenceEvolutionExecution.ts"

$content = @'
export interface FounderCommandEvolutionExecutionResult {

    commandId: string;

    executed: boolean;

    direction: string;

    governanceApproved: boolean;

    timestamp: number;

}



export class FounderCommandIntelligenceEvolutionExecution {


    static execute(
        commandId: string,
        direction: string,
        governanceApproved: boolean
    ): FounderCommandEvolutionExecutionResult {


        return {

            commandId,

            executed:
                governanceApproved,

            direction,

            governanceApproved,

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

Write-Host "MCK-FOUNDER-COMMAND-006.24 materialized"