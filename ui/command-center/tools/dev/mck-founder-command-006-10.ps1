$target = "src/core/founder/intelligence/FounderCommandIntelligenceCommandSurfaceAdapter.ts"

$content = @'
import type {
    FounderCommandIntelligenceRuntimeDecision
}
from "./FounderCommandIntelligenceRuntimeBridge";


export interface FounderCommandIntelligenceSurfaceState {

    commandId: string;

    status: string;

    visible: boolean;

    timestamp: number;

}



export class FounderCommandIntelligenceCommandSurfaceAdapter {


    static present(
        decision: FounderCommandIntelligenceRuntimeDecision
    ): FounderCommandIntelligenceSurfaceState {


        return {

            commandId:
                decision.commandId,


            status:
                decision.executable
                    ? "READY"
                    : "BLOCKED",


            visible:
                true,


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

Write-Host "MCK-FOUNDER-COMMAND-006.10 materialized"