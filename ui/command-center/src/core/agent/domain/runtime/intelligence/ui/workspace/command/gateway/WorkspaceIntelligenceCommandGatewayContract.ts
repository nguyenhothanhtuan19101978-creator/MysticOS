/**
 * MCK-UI-011.1
 *
 * Workspace Intelligence Command Gateway Contract
 *
 * Responsibility:
 * Defines command gateway boundary
 * between Command Center and Intelligence Workspace.
 *
 * Boundary:
 *
 * Founder Command Center
 *          ↓
 * Command Gateway
 *          ↓
 * Governance
 *
 * No execution.
 * No runtime mutation.
 */


export type WorkspaceCommandGatewayState =

    | "received"
    | "validated"
    | "observing";




export interface WorkspaceIntelligenceCommandGatewayContract {



    gatewayId:
        string;



    commandId:
        string;



    workspaceId:
        string;



    source:
        "founder-command-center";



    state:
        WorkspaceCommandGatewayState;



    governanceRequired:
        boolean;



    constitutionBoundary:
        "preserved"
        | "violated";



    receivedAt:
        string;

}
