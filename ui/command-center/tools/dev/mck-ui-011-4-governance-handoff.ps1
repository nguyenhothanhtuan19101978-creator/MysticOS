$ErrorActionPreference = "Stop"

$root = "src/core/agent/domain/runtime/intelligence/ui/workspace/command/gateway"

$adapter = Join-Path $root "WorkspaceIntelligenceCommandGatewayGovernanceHandoff.ts"
$test = Join-Path $root "tests/WorkspaceIntelligenceCommandGatewayGovernanceHandoffTest.ts"

@"
/**
 * MCK-UI-011.4
 *
 * Workspace Intelligence Command Gateway Governance Handoff
 *
 * Responsibility:
 * Transfers a validated gateway context to the governance boundary.
 *
 * Boundary:
 *
 * Validated Gateway
 *        ↓
 * Governance Handoff
 *        ↓
 * Governance
 *
 * No governance decision.
 * No execution.
 * No runtime mutation.
 */

import type {
    WorkspaceCommandContract
} from "../WorkspaceCommandContract";

import type {
    WorkspaceIntelligenceCommandGatewayContract
} from "./WorkspaceIntelligenceCommandGatewayContract";


export class WorkspaceIntelligenceCommandGatewayGovernanceHandoff {


    handoff(
        gateway:
            WorkspaceIntelligenceCommandGatewayContract,
        command:
            WorkspaceCommandContract
    ): WorkspaceCommandContract {


        if (
            gateway.state !==
            "validated"
        ) {
            throw new Error(
                "Workspace Intelligence Command Gateway Governance Handoff FAILED: gateway is not validated"
            );
        }


        if (
            gateway.commandId !==
            command.commandId
        ) {
            throw new Error(
                "Workspace Intelligence Command Gateway Governance Handoff FAILED: command identity mismatch"
            );
        }


        if (
            gateway.constitutionBoundary !==
            "preserved"
        ) {
            throw new Error(
                "Workspace Intelligence Command Gateway Governance Handoff FAILED: constitution boundary violation"
            );
        }


        return command;

    }

}
"@ | Set-Content -Path $adapter -Encoding UTF8

@"
/**
 * MCK-UI-011.4
 *
 * Workspace Intelligence Command Gateway Governance Handoff Test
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

import {
    WorkspaceIntelligenceCommandGatewayGovernanceHandoff
} from "../WorkspaceIntelligenceCommandGatewayGovernanceHandoff";


const command: WorkspaceCommandContract = {

    commandId:
        "workspace-gateway-governance-handoff-test",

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


const handoff =
    new WorkspaceIntelligenceCommandGatewayGovernanceHandoff();


const gateway =
    gatewayProvider.provide(command);


const validated =
    validationProvider.validate(gateway);


const handedOff =
    handoff.handoff(
        validated,
        command
    );


if (
    handedOff.commandId !==
    command.commandId
) {
    throw new Error(
        "WorkspaceIntelligenceCommandGatewayGovernanceHandoffTest FAILED: command identity"
    );
}


if (
    handedOff.source !==
    "founder-command-center"
) {
    throw new Error(
        "WorkspaceIntelligenceCommandGatewayGovernanceHandoffTest FAILED: source"
    );
}


if (
    handedOff.target !==
    "intelligence-workspace"
) {
    throw new Error(
        "WorkspaceIntelligenceCommandGatewayGovernanceHandoffTest FAILED: target"
    );
}


if (
    handedOff.governanceRequired !==
    true
) {
    throw new Error(
        "WorkspaceIntelligenceCommandGatewayGovernanceHandoffTest FAILED: governance requirement"
    );
}


console.log(
    "WorkspaceIntelligenceCommandGatewayGovernanceHandoffTest PASS",
    {
        commandId:
            handedOff.commandId,
        gatewayState:
            validated.state,
        governanceRequired:
            handedOff.governanceRequired
    }
);
"@ | Set-Content -Path $test -Encoding UTF8


Write-Host ""
Write-Host "=== MCK-UI-011.4 ===" -ForegroundColor Cyan

Write-Host "[1/4] Governance handoff adapter created"
Write-Host "[2/4] Governance handoff test created"

Write-Host "[3/4] TypeScript validation" -ForegroundColor Yellow
npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    throw "TypeScript validation FAILED"
}

Write-Host "[4/4] Runtime test" -ForegroundColor Yellow
npx tsx $test

if ($LASTEXITCODE -ne 0) {
    throw "MCK-UI-011.4 runtime test FAILED"
}

Write-Host ""
Write-Host "MCK-UI-011.4 PASS" -ForegroundColor Green
