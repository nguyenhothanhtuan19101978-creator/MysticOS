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
