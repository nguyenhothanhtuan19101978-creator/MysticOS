$target = "src/core/founder/intelligence/FounderCommandIntelligenceContract.ts"

$content = @'
export interface FounderCommandIntelligenceContext {

    commandId: string;

    intent: string;

    executor: string;

    timestamp: number;

}



export interface FounderCommandIntelligenceInsight {

    insightId: string;

    commandId: string;

    category: string;

    confidence: number;

    timestamp: number;

}
'@

New-Item `
    -ItemType Directory `
    -Force `
    -Path "src/core/founder/intelligence" | Out-Null


Set-Content `
    -Path $target `
    -Value $content `
    -Encoding UTF8


Write-Host "MCK-FOUNDER-COMMAND-006.1 materialized"