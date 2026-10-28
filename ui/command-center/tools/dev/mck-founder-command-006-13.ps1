$target = "src/core/founder/intelligence/FounderCommandIntelligenceHistoryReconstruction.ts"

$content = @'
export interface FounderCommandHistoryEntry {

    commandId: string;

    stage: string;

    detail: string;

    timestamp: number;

}



export class FounderCommandIntelligenceHistoryReconstruction {


    static reconstruct(
        entries: FounderCommandHistoryEntry[]
    ): FounderCommandHistoryEntry[] {


        return entries
            .sort(
                (a,b) =>
                    a.timestamp - b.timestamp
            );

    }


}
'@

Set-Content `
    -Path $target `
    -Value $content `
    -Encoding UTF8


Write-Host "MCK-FOUNDER-COMMAND-006.13 materialized"