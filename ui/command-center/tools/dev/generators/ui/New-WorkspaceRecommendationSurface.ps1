$root = Get-Location

$base = Join-Path `
$root `
"src/core/agent/domain/runtime/intelligence/ui/workspace/command/execution/recommendation/surface"

$testDir = Join-Path `
$base `
"tests"

New-Item `
-ItemType Directory `
-Force `
-Path $testDir | Out-Null


$contract = Join-Path `
$base `
"WorkspaceRecommendationSurfaceContract.ts"


$provider = Join-Path `
$base `
"WorkspaceRecommendationSurfaceProvider.ts"


$test = Join-Path `
$testDir `
"WorkspaceRecommendationSurfaceProviderTest.ts"


@"
export interface WorkspaceRecommendationSurfaceContract {

    surfaceId: string;

    recommendationId: string;

    governanceState: string;

    confidence: number;

    displayState: string;

    visibility: string;

    observation: string;
}
"@ | Set-Content $contract


@"
import {
    WorkspaceRecommendationSurfaceContract
}
from "./WorkspaceRecommendationSurfaceContract";


export class WorkspaceRecommendationSurfaceProvider {


    project(
        recommendationId: string,
        governanceState: string,
        confidence: number,
        summary: string
    ): WorkspaceRecommendationSurfaceContract {


        const visible =
            governanceState === "observing";


        return {

            surfaceId:
                "workspace-recommendation-surface-" +
                Date.now(),

            recommendationId,

            governanceState,

            confidence,

            displayState:
                visible
                    ? "available"
                    : "restricted",

            visibility:
                visible
                    ? "visible"
                    : "hidden",

            observation:
                summary
        };
    }
}
"@ | Set-Content $provider


@"
import {
    WorkspaceRecommendationSurfaceProvider
}
from "../WorkspaceRecommendationSurfaceProvider";


const provider =
    new WorkspaceRecommendationSurfaceProvider();


const result =
    provider.project(
        "workspace-recommendation-test",
        "observing",
        0.99,
        "Recommendation intelligence surfaced."
    );


console.log(
    "WorkspaceRecommendationSurfaceProviderTest PASS",
    result
);
"@ | Set-Content $test


Write-Host `
"Workspace Recommendation Surface generated"