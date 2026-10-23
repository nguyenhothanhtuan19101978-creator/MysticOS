/**
 * MCK-UI-008.1
 *
 * Workspace Runtime Binding Contract
 *
 * Responsibility:
 * - Define runtime information
 *   exposed to workspace layer.
 *
 * Boundary:
 * Runtime provides observation.
 * Workspace composes representation.
 */


export type WorkspaceRuntimeHealth =
    | "healthy"
    | "degraded"
    | "critical";



export type WorkspaceRuntimeObservationState =
    | "active"
    | "observing"
    | "unavailable";



export interface WorkspaceRuntimeBindingContract {



    runtimeId:
        string;



    runtimeHealth:
        WorkspaceRuntimeHealth;



    observationState:
        WorkspaceRuntimeObservationState;



    confidence:
        number;



    evidenceCount:
        number;



    governanceState:
        string;



}
