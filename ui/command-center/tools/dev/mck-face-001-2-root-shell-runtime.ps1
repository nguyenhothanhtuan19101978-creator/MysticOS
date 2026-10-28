$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "=== MCK-FACE-001.2 ===" -ForegroundColor Cyan
Write-Host "Face Root Shell Runtime"
Write-Host ""

$runtimeDir = "src/ui/face/runtime"
$testDir = "$runtimeDir/tests"

New-Item -ItemType Directory -Force $runtimeDir | Out-Null
New-Item -ItemType Directory -Force $testDir | Out-Null

Write-Host "[1/4] Runtime factory created"

@"
import type {
    FaceRootShellContract
} from "../contracts/FaceRootShellContract";

export function createFaceRootShellRuntime(
    shellId: string
): FaceRootShellContract {

    return {
        shellId,

        regions: [
            "IDENTITY",
            "WORLD",
            "PRESENCE",
            "STATUS"
        ],

        worldSurface:
            "LIVING_WORLD",

        constitutionBoundary:
            "preserved"
    };
}
"@ | Set-Content "$runtimeDir/FaceRootShellRuntimeFactory.ts" -Encoding UTF8

Write-Host "[2/4] Runtime factory created"

@"
import {
    createFaceRootShellRuntime
} from "../FaceRootShellRuntimeFactory";

const runtime =
    createFaceRootShellRuntime(
        "mysticos-face-root-runtime-test"
    );

if (
    runtime.shellId !==
        "mysticos-face-root-runtime-test"
    ||
    runtime.regions.length !== 4
    ||
    !runtime.regions.includes("IDENTITY")
    ||
    !runtime.regions.includes("WORLD")
    ||
    !runtime.regions.includes("PRESENCE")
    ||
    !runtime.regions.includes("STATUS")
    ||
    runtime.worldSurface !==
        "LIVING_WORLD"
    ||
    runtime.constitutionBoundary !==
        "preserved"
) {
    throw new Error(
        "MCK-FACE-001.2 Runtime Test FAILED"
    );
}

console.log(
    "MCK-FACE-001.2 Runtime Test PASS",
    runtime
);
"@ | Set-Content "$testDir/FaceRootShellRuntimeTest.ts" -Encoding UTF8

Write-Host "[3/4] TypeScript validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    throw "MCK-FACE-001.2 TypeScript validation FAILED"
}

Write-Host "[4/4] Runtime test"

npx tsx "$testDir/FaceRootShellRuntimeTest.ts"

if ($LASTEXITCODE -ne 0) {
    throw "MCK-FACE-001.2 runtime test FAILED"
}

Write-Host ""
Write-Host "MCK-FACE-001.2 PASS" -ForegroundColor Green
Write-Host ""
