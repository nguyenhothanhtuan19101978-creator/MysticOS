/**
 * MCK-UI-004.2
 *
 * Spatial Command Center View Model
 *
 * Responsibility:
 * - Define read-only spatial observation view.
 *
 * Boundary:
 * View represents.
 * Spatial Intelligence decides.
 */


export interface SpatialCommandCenterViewModel {


    title:
        string;


    sceneSummary:
        string;


    activeEntitySummary:
        string;


    health:
        string;


    confidenceLabel:
        string;


    observation:
        string;


}
