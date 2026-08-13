# ==========================================
# MCK-TEMPLE-REALITY-028.1
# Reality Evolution Intelligence Surface Bridge
# Build Stabilization Gate
# ==========================================

Write-Host "=== MCK-TEMPLE-REALITY-028.1 ==="
Write-Host "Reality Evolution Surface Build Stabilization"


$adapter="src/core/reality/temple/intelligence/RealityEvolutionSurfaceAdapter.ts"
$provider="src/core/reality/temple/intelligence/RealityEvolutionSurfaceProvider.ts"
$test="src/core/reality/temple/intelligence/tests/RealityEvolutionSurface.test.ts"


@"
import type {
    RealityEvolutionSurfaceState
} from "./RealityEvolutionSurfaceState";

import type {
    RealityStrategicState
} from "../../../../spatial/reality/strategic/RealityStrategicState";


export class RealityEvolutionSurfaceAdapter {

    adapt(
        state: RealityStrategicState
    ): RealityEvolutionSurfaceState {

        return {
            phase: state.phase,
            awareness: state.awareness,
            signalCount: state.signals,
            recommendation: state.recommendation,
            governance: state.governance
        };
    }
}
"@ | Out-File $adapter -Encoding utf8


@"
import type {
    RealityEvolutionSurfaceState
} from "./RealityEvolutionSurfaceState";


export class RealityEvolutionSurfaceProvider {

    private readonly state: RealityEvolutionSurfaceState;


    constructor(
        state: RealityEvolutionSurfaceState
    ) {
        this.state = state;
    }


    provide(): RealityEvolutionSurfaceState {
        return this.state;
    }
}
"@ | Out-File $provider -Encoding utf8


@"
import {
    RealityEvolutionSurfaceProvider
} from "../RealityEvolutionSurfaceProvider";


export function RealityEvolutionSurfaceTest(){

    const provider =
        new RealityEvolutionSurfaceProvider({
            phase:"autonomous",
            awareness:100,
            signalCount:5,
            recommendation:true,
            governance:"allowed"
        });


    return (
        provider.provide().phase === "autonomous"
    );
}
"@ | Out-File $test -Encoding utf8


Write-Host "[1/3] Type imports fixed"
Write-Host "[2/3] Runtime syntax stabilized"


npx tsc --noEmit

if($LASTEXITCODE -ne 0){
    Write-Host "TypeScript validation FAILED"
    exit 1
}


Write-Host "[3/3] Build validation"

npm run build


if($LASTEXITCODE -ne 0){
    Write-Host "Build FAILED"
    exit 1
}


Write-Host ""
Write-Host "=== MCK-TEMPLE-REALITY-028.1 PASS ==="