/**
 * MCK-UI-007.1
 *
 * Intelligence Workspace Contract
 *
 * Responsibility:
 * - Define workspace boundary
 *   for Command Center intelligence.
 *
 * Boundary:
 * Workspace composes.
 * Intelligence decides.
 */


export type IntelligenceWorkspaceState =
    | "ready"
    | "observing"
    | "degraded";



export interface IntelligenceWorkspacePanelReference {


    panelId:
        string;


    title:
        string;


    priority:
        number;

}



export interface IntelligenceWorkspaceContract {


    workspaceId:
        string;



    title:
        string;



    state:
        IntelligenceWorkspaceState;



    panels:
        IntelligenceWorkspacePanelReference[];



    summary:
        string;



    observationCount:
        number;


}
