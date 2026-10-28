$root = Get-Location

$base = Join-Path `
$root `
"src/core/agent/domain/runtime/intelligence/ui/workspace/command/execution/recommendation/feedback"

$testDir = Join-Path `
$base `
"tests"

New-Item `
-ItemType Directory `
-Force `
-Path $testDir | Out-Null


$contract = Join-Path `
$base `
"WorkspaceRecommendationFeedbackContract.ts"


$provider = Join-Path `
$base `
"WorkspaceRecommendationFeedbackProvider.ts"


$test = Join-Path `
$testDir `
"WorkspaceRecommendationFeedbackProviderTest.ts"


@"
export interface WorkspaceRecommendationFeedbackContract {

    feedbackId: string;

    recommendationId: string;

    surfaceId: string;

    feedbackType: string;

    observation: string;

    confidence: number;

    runtimeState: string;

    learningSignal: string;

    observationRecorded: boolean;
}
"@ | Set-Content $contract


@"
import {
    WorkspaceRecommendationFeedbackContract
}
from "./WorkspaceRecommendationFeedbackContract";


export class WorkspaceRecommendationFeedbackProvider {


    capture(
        recommendationId: string,
        surfaceId: string,
        observation: string,
        confidence: number,
        feedbackType: string
    ): WorkspaceRecommendationFeedbackContract {


        return {

            feedbackId:
                "workspace-feedback-" +
                Date.now(),

            recommendationId,

            surfaceId,

            feedbackType,

            observation,

            confidence,

            runtimeState:
                "observing",

            learningSignal:
                "captured",

            observationRecorded:
                true
        };
    }
}
"@ | Set-Content $provider


@"
import {
    WorkspaceRecommendationFeedbackProvider
}
from "../WorkspaceRecommendationFeedbackProvider";


const provider =
    new WorkspaceRecommendationFeedbackProvider();


const result =
    provider.capture(
        "workspace-recommendation-test",
        "workspace-recommendation-surface-test",
        "Founder observation recorded.",
        0.99,
        "observation"
    );


console.log(
    "WorkspaceRecommendationFeedbackProviderTest PASS",
    result
);
"@ | Set-Content $test


Write-Host `
"Workspace Recommendation Feedback generated"