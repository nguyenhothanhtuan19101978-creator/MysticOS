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
