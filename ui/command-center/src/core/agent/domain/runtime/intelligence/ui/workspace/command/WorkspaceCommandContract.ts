/**
 * MCK-UI-009.1
 *
 * Workspace Command Contract
 *
 * Responsibility:
 * Defines command intent
 * crossing Workspace boundary.
 *
 * Boundary:
 *
 * UI observes intent.
 * Governance decides.
 * Runtime executes.
 */


export type WorkspaceCommandType =

    | "observe"
    | "inspect"
    | "refresh"
    | "audit";



export interface WorkspaceCommandContract {


    commandId:
        string;



    commandType:
        WorkspaceCommandType;



    source:
        "founder-command-center";



    target:
        "intelligence-workspace";



    payload:
        Record<string, unknown>;



    governanceRequired:
        boolean;



    createdAt:
        string;

}
