Write-Host ""
Write-Host "[MCK-BRIDGE-002.4.3] Awareness Synchronization Generator START"
Write-Host ""

$root = ".\src\core\bridge\execution\feedback\awareness"

$files = @(
    "EvidenceAwarenessContext.ts",
    "EvidenceAwarenessResult.ts",
    "EvidenceAwarenessAdapter.ts"
)

if (!(Test-Path $root)) {
    New-Item -ItemType Directory -Path $root | Out-Null
    Write-Host "[CREATE] $root"
}

foreach ($file in $files) {

    $path = Join-Path $root $file

    if (Test-Path $path) {
        Write-Host "[EXISTS] $file"
        continue
    }

    switch ($file) {

        "EvidenceAwarenessContext.ts" {

@"
export interface EvidenceAwarenessContext {
    evidenceId: string;
    source: string;
    timestamp: string;
}
"@ | Out-File $path -Encoding utf8

        }

        "EvidenceAwarenessResult.ts" {

@"
export interface EvidenceAwarenessResult {
    awarenessId: string;
    synchronized: boolean;
    message: string;
}
"@ | Out-File $path -Encoding utf8

        }

        "EvidenceAwarenessAdapter.ts" {

@"
import type { EvidenceAwarenessContext } from "./EvidenceAwarenessContext";
import type { EvidenceAwarenessResult } from "./EvidenceAwarenessResult";

export class EvidenceAwarenessAdapter {

    synchronize(
        context: EvidenceAwarenessContext
    ): EvidenceAwarenessResult {

        return {
            awarenessId:
                \`AWARENESS-\${Date.now()}\`,

            synchronized: true,

            message:
                \`Evidence \${context.evidenceId} synchronized\`
        };
    }
}
"@ | Out-File $path -Encoding utf8

        }
    }

    Write-Host "[CREATE] $file"
}


$evidence = @{
    milestone = "MCK-BRIDGE-002.4.3"
    generated = $true
    files = $files.Count
    timestamp = Get-Date
}

$evidence |
ConvertTo-Json |
Out-File ".\tools\dev\mck-bridge-002-4-3-awareness-evidence.json"

Write-Host ""
Write-Host "[EVIDENCE] Generated"
Write-Host ""
Write-Host "[MCK-BRIDGE-002.4.3] COMPLETE"