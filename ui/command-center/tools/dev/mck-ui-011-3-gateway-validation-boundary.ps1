$ErrorActionPreference = "Stop"

$root = "src/core/agent/domain/runtime/intelligence/ui/workspace/command/gateway"

$validator = Join-Path $root "WorkspaceIntelligenceCommandGatewayValidationProvider.ts"
$test = Join-Path $root "tests/WorkspaceIntelligenceCommandGatewayValidationTest.ts"

@"
/**
 * MCK-UI-011.3
 *
 * Workspace Intelligence Command Gateway Validation Boundary
 *
 * Responsibility:
 * Validates an already-created gateway context before governance.
 *
 * Boundary:
 *
 * Founder Command Center
 *          ↓
 * Command
 *          ↓
 * Gateway
 *          ↓
 * Validation
 *          ↓
 * Governance
 *
 * No execution.
 * No runtime mutation.
 * No governance decision.
 */

import type {
    WorkspaceIntelligenceCommandGatewayContract,
    WorkspaceCommandGatewayState
} from "./WorkspaceIntelligenceCommandGatewayContract";


export class WorkspaceIntelligenceCommandGatewayValidationProvider {

    validate(
        gateway: WorkspaceIntelligenceCommandGatewayContract
    ): WorkspaceIntelligenceCommandGatewayContract {

        if (
            !gateway.gatewayId ||
            !gateway.commandId ||
            !gateway.workspaceId ||
            !gateway.receivedAt
        ) {
            throw new Error(
                "Workspace Intelligence Command Gateway validation failed: incomplete gateway context"
            );
        }


        if (
            gateway.source !==
            "founder-command-center"
        ) {
            throw new Error(
                "Workspace Intelligence Command Gateway validation failed: invalid source"
            );
        }


        if (
            gateway.constitutionBoundary !==
            "preserved"
        ) {
            throw new Error(
                "Workspace Intelligence Command Gateway validation failed: constitution boundary violation"
            );
        }


        if (
            gateway.state !==
            "received"
        ) {
            throw new Error(
                "Workspace Intelligence Command Gateway validation failed: invalid lifecycle state"
            );
        }


        const validatedState:
            WorkspaceCommandGatewayState =
            "validated";


        return {
            ...gateway,
            state: validatedState
        };

    }

}
"@ | Set-Content -Path $validator -Encoding UTF8

@"
/**
 * MCK-UI-011.3
 *
 * Workspace Intelligence Command Gateway Validation Test
 */

import type {
    WorkspaceCommandContract
} from "../../WorkspaceCommandContract";

import {
    WorkspaceIntelligenceCommandGatewayProvider
} from "../WorkspaceIntelligenceCommandGatewayProvider";

import {
    WorkspaceIntelligenceCommandGatewayValidationProvider
} from "../WorkspaceIntelligenceCommandGatewayValidationProvider";


const command: WorkspaceCommandContract = {

    commandId:
        "workspace-gateway-validation-test",

    commandType:
        "inspect",

    source:
        "founder-command-center",

    target:
        "intelligence-workspace",

    payload:
    {
        scope:
            "workspace"
    },

    governanceRequired:
        true,

    createdAt:
        new Date().toISOString()

};


const gatewayProvider =
    new WorkspaceIntelligenceCommandGatewayProvider();


const validationProvider =
    new WorkspaceIntelligenceCommandGatewayValidationProvider();


const gateway =
    gatewayProvider.provide(command);


if (
    gateway.state !==
    "received"
) {
    throw new Error(
        "WorkspaceIntelligenceCommandGatewayValidationTest FAILED: initial state"
    );
}


const validated =
    validationProvider.validate(gateway);


if (
    validated.state !==
    "validated"
) {
    throw new Error(
        "WorkspaceIntelligenceCommandGatewayValidationTest FAILED: validation state"
    );
}


if (
    validated.commandId !==
    command.commandId
) {
    throw new Error(
        "WorkspaceIntelligenceCommandGatewayValidationTest FAILED: command identity"
    );
}


if (
    validated.source !==
    "founder-command-center"
) {
    throw new Error(
        "WorkspaceIntelligenceCommandGatewayValidationTest FAILED: source"
    );
}


if (
    validated.constitutionBoundary !==
    "preserved"
) {
    throw new Error(
        "WorkspaceIntelligenceCommandGatewayValidationTest FAILED: constitution boundary"
    );
}


if (
    validated.governanceRequired !==
    true
) {
    throw new Error(
        "WorkspaceIntelligenceCommandGatewayValidationTest FAILED: governance requirement"
    );
}


console.log(
    "WorkspaceIntelligenceCommandGatewayValidationTest PASS",
    {
        gatewayId:
            validated.gatewayId,
        commandId:
            validated.commandId,
        state:
            validated.state,
        constitutionBoundary:
            validated.constitutionBoundary
    }
);
"@ | Set-Content -Path $test -Encoding UTF8

Write-Host ""
Write-Host "=== MCK-UI-011.3 ===" -ForegroundColor Cyan
Write-Host "[1/4] Validation provider created"
Write-Host "[2/4] Validation test created"

Write-Host "[3/4] TypeScript validation" -ForegroundColor Yellow
npx tsc --noEmit
if ($LASTEXITCODE -ne 0) {
    throw "TypeScript validation FAILED"
}

Write-Host "[4/4] Runtime test" -ForegroundColor Yellow
npx tsx $test
if ($LASTEXITCODE -ne 0) {
    throw "MCK-UI-011.3 runtime test FAILED"
}

Write-Host ""
Write-Host "MCK-UI-011.3 PASS" -ForegroundColor Green
