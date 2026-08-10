/**
 * MCK-UI-006.1
 *
 * Unified Intelligence Panel Contract
 *
 * Responsibility:
 * - Define presentation boundary
 *   for Unified Intelligence.
 *
 * Boundary:
 * Intelligence decides.
 * Panel presents.
 */


export type IntelligencePanelStatus =
    | "active"
    | "observing"
    | "degraded";



export interface UnifiedIntelligencePanelContract {


    panelId:
        string;


    title:
        string;


    status:
        IntelligencePanelStatus;



    health:
        string;



    confidenceLabel:
        string;



    summary:
        string;



    observation:
        string;



    evidenceCount:
        number;



}
