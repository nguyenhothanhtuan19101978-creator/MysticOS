import type {
    WorkspaceCommandGovernanceContract
}
from "./WorkspaceCommandGovernanceContract";

import type {
    WorkspaceCommandContract
}
from "../WorkspaceCommandContract";


/**
 * MCK-UI-010.2
 *
 * Workspace Command Governance Decision Provider
 *
 * Responsibility:
 * Creates governance decisions for workspace commands.
 *
 * Boundary:
 *
 * Command
 *   ↓
 * Governance Decision
 *   ↓
 * Contract
 *
 * No execution.
 * No mutation.
 */


export class WorkspaceCommandGovernanceDecisionProvider {



    provide(
        command: WorkspaceCommandContract
    ): WorkspaceCommandGovernanceContract {



        return {

            commandId:
                command.commandId,


            governanceState:
                "observing",


            reason:
                "Workspace command requires governance observation.",


            constitutionBoundary:
                "preserved",


            confidence:
                0.99,


            evaluatedAt:
                new Date().toISOString()

        };

    }

}
