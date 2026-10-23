/**
 * MCK-UI-005.1
 *
 * Unified Intelligence Surface Contract
 *
 * Responsibility:
 * - Define unified read-only observation
 *   boundary for Command Center.
 *
 * Boundary:
 * Founder intelligence observes.
 * Spatial intelligence observes.
 * Unified surface aggregates.
 */


export type UnifiedIntelligenceHealth =
    | "healthy"
    | "warning"
    | "critical";



export interface FounderIntelligenceSnapshot {


    observation:
        string;


    confidence:
        number;


}



export interface SpatialIntelligenceSnapshot {


    observation:
        string;


    activeEntities:
        number;


    confidence:
        number;


}



export interface UnifiedIntelligenceSurfaceSnapshot {


    health:
        UnifiedIntelligenceHealth;


    confidence:
        number;


    founder:
        FounderIntelligenceSnapshot;


    spatial:
        SpatialIntelligenceSnapshot;


    summary:
        string;

}



export interface UnifiedIntelligenceSurfaceContract {


    getUnifiedIntelligenceSnapshot():
        UnifiedIntelligenceSurfaceSnapshot;


}
