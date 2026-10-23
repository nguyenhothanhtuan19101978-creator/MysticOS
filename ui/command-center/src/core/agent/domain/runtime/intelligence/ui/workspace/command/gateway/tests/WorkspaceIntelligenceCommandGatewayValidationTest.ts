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
