import type {
    WorkspaceCommandContract
}
from "../WorkspaceCommandContract";


import type {
    WorkspaceIntelligenceCommandGatewayContract
}
from "./WorkspaceIntelligenceCommandGatewayContract";



/**
 * MCK-UI-011.2
 *
 * Workspace Intelligence Command Gateway Provider
 *
 * Responsibility:
 * Creates gateway context for workspace commands.
 *
 * Boundary:
 *
 * Command
 *    ↓
 * Gateway
 *    ↓
 * Governance
 *
 * No execution.
 * No mutation.
 */


export class WorkspaceIntelligenceCommandGatewayProvider {



    provide(
        command: WorkspaceCommandContract
    ): WorkspaceIntelligenceCommandGatewayContract {



        return {

            gatewayId:
                `workspace-gateway-${Date.now()}`,



            commandId:
                command.commandId,



            workspaceId:
                "intelligence-command-center-workspace",



            source:
                "founder-command-center",



            state:
                "received",



            governanceRequired:
                command.governanceRequired,



            constitutionBoundary:
                "preserved",



            receivedAt:
                new Date().toISOString()

        };

    }

}
