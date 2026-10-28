# ==========================================
# MCK-TEMPLE-REALITY-032
# Temple Reality Governance Feedback Loop Layer
# ==========================================

Write-Host "=== MCK-TEMPLE-REALITY-032 ==="
Write-Host "Temple Reality Governance Feedback Loop Layer"


$root="src/core/reality/temple/governance-feedback"

New-Item -ItemType Directory -Force "$root/tests" | Out-Null


@"
export interface RealityGovernanceFeedbackContract {

    responseStatus:string;

    governanceDecision:string;

    learningSignal:string;

    evolutionImpact:number;

}
"@ | Out-File "$root/RealityGovernanceFeedbackContract.ts" -Encoding utf8



@"
import type {
    RealityGovernanceFeedbackContract
} from "./RealityGovernanceFeedbackContract";


export interface RealityGovernanceFeedbackState {

    active:boolean;

    feedback:
        RealityGovernanceFeedbackContract;

}
"@ | Out-File "$root/RealityGovernanceFeedbackState.ts" -Encoding utf8



@"
export interface RealityGovernanceFeedbackSignal {

    source:string;

    message:string;

    timestamp:number;

}
"@ | Out-File "$root/RealityGovernanceFeedbackSignal.ts" -Encoding utf8



@"
import type {
    RealityAutonomousResponseState
} from "../response/RealityAutonomousResponseState";


import type {
    RealityGovernanceFeedbackContract
} from "./RealityGovernanceFeedbackContract";


export class RealityGovernanceFeedbackAdapter {


    adapt(
        state:RealityAutonomousResponseState
    ):RealityGovernanceFeedbackContract {


        const allowed =
            state.response.responseAllowed;


        return {

            responseStatus:
                allowed
                    ? "executed"
                    : "blocked",


            governanceDecision:
                state.response.governanceStatus,


            learningSignal:
                allowed
                    ? "positive"
                    : "restricted",


            evolutionImpact:
                allowed
                    ? state.response.responseIntensity
                    : 0

        };

    }

}
"@ | Out-File "$root/RealityGovernanceFeedbackAdapter.ts" -Encoding utf8



@"
import type {
    RealityGovernanceFeedbackState
} from "./RealityGovernanceFeedbackState";


export class RealityGovernanceFeedbackProvider {


    private readonly state:
        RealityGovernanceFeedbackState;


    constructor(
        state:RealityGovernanceFeedbackState
    ){

        this.state = state;

    }


    provide():
        RealityGovernanceFeedbackState {

        return this.state;

    }

}
"@ | Out-File "$root/RealityGovernanceFeedbackProvider.ts" -Encoding utf8



@"
export class RealityGovernanceFeedbackMemory {


    private records:string[] = [];


    remember(
        signal:string
    ){

        this.records.push(signal);

    }


    count(){

        return this.records.length;

    }

}
"@ | Out-File "$root/RealityGovernanceFeedbackMemory.ts" -Encoding utf8



@"
import {
    RealityGovernanceFeedbackAdapter
} from "../RealityGovernanceFeedbackAdapter";


export function RealityGovernanceFeedbackTest(){


    const adapter =
        new RealityGovernanceFeedbackAdapter();


    const result =
        adapter.adapt({

            active:true,

            response:{

                responseMode:"adaptive",

                evolutionState:"adaptive",

                responseIntensity:80,

                responseAllowed:true,

                governanceStatus:"eligible"

            }

        });


    return (

        result.responseStatus === "executed" &&
        result.evolutionImpact === 80

    );

}
"@ | Out-File "$root/tests/RealityGovernanceFeedback.test.ts" -Encoding utf8



Write-Host "[1/6] Feedback contracts created"
Write-Host "[2/6] Feedback signal created"
Write-Host "[3/6] Feedback adapter/provider created"
Write-Host "[4/6] Feedback memory created"


Write-Host "[5/6] TypeScript validation"

npx tsc --noEmit

if($LASTEXITCODE -ne 0){
    Write-Host "TypeScript FAILED"
    exit 1
}


Write-Host "[6/6] Build validation"

npm run build

if($LASTEXITCODE -ne 0){
    Write-Host "Build FAILED"
    exit 1
}


Write-Host ""
Write-Host "=== MCK-TEMPLE-REALITY-032 PASS ==="