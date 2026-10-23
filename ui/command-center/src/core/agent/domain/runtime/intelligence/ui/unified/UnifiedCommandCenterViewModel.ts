/**
 * MCK-UI-005.2
 *
 * Unified Command Center View Model
 *
 * Responsibility:
 * - Represent unified intelligence
 *   observation for UI.
 *
 * Boundary:
 * View only.
 */


export interface UnifiedCommandCenterViewModel {


    title:
        string;


    health:
        string;


    confidenceLabel:
        string;


    summary:
        string;


    founderObservation:
        string;


    spatialObservation:
        string;


    activeEntities:
        string;


}
