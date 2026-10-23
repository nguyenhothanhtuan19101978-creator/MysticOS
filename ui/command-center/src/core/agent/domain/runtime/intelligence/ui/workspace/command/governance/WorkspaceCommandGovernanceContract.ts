/**
 * MCK-UI-010.1
 *
 * Workspace Command Governance Contract
 *
 * Responsibility:
 * Defines governance decision boundary
 * for workspace commands.
 *
 * Boundary:
 *
 * Command requests.
 * Governance decides.
 * Runtime executes later.
 */



export type WorkspaceCommandGovernanceState =

    | "pending"
    | "approved"
    | "rejected"
    | "observing";




export interface WorkspaceCommandGovernanceContract {



    commandId:
        string;



    governanceState:
        WorkspaceCommandGovernanceState;



    reason:
        string;



    constitutionBoundary:
        "preserved"
        | "violated";



    confidence:
        number;



    evaluatedAt:
        string;

}
