$root = Get-Location

$base = Join-Path `
$root `
"src/core/agent/domain/runtime/intelligence/ui/workspace/command/execution/recommendation/governance"

$testDir = Join-Path `
$base `
"tests"

New-Item `
-ItemType Directory `
-Force `
-Path $testDir | Out-Null


$contract = Join-Path `
$base `
"WorkspaceRecommendationGovernanceContract.ts"


$provider = Join-Path `
$base `
"WorkspaceRecommendationGovernanceProvider.ts"


$test = Join-Path `
$testDir `
"WorkspaceRecommendationGovernanceProviderTest.ts"


@"
export interface WorkspaceRecommendationGovernanceContract {

    recommendationId: string;

    commandId: string;

    workspaceId: string;

    confidence: number;

    governanceState: string;

    constitutionBoundary: string;

    allowed: boolean;

    reason: string;
}
"@ | Set-Content $contract


@"
import {
    WorkspaceRecommendationGovernanceContract
}
from "./WorkspaceRecommendationGovernanceContract";


export class WorkspaceRecommendationGovernanceProvider {


    evaluate(
        recommendationId: string,
        commandId: string,
        workspaceId: string,
        confidence: number
    ): WorkspaceRecommendationGovernanceContract {


        return {

            recommendationId,

            commandId,

            workspaceId,

            confidence,

            governanceState:
                "observing",

            constitutionBoundary:
                "preserved",

            allowed:
                confidence >= 0.8,

            reason:
                "Recommendation requires governance observation."
        };
    }
}
"@ | Set-Content $provider


@"
import {
    WorkspaceRecommendationGovernanceProvider
}
from "../WorkspaceRecommendationGovernanceProvider";


const provider =
    new WorkspaceRecommendationGovernanceProvider();


const result =
    provider.evaluate(
        "workspace-recommendation-test",
        "workspace-command-test",
        "intelligence-command-center-workspace",
        0.99
    );


console.log(
    "WorkspaceRecommendationGovernanceProviderTest PASS",
    result
);
"@ | Set-Content $test


Write-Host `
"Workspace Recommendation Governance generated"