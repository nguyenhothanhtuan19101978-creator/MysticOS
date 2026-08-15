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
