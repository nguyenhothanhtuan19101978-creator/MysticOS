/**
 * MCK-UI-003.13.1
 *
 * Founder Intelligence Surface State Model
 *
 * Responsibility:
 * - Represent read-only observation state for Founder UI.
 *
 * Boundary:
 * Surface observes.
 * Domain reasons.
 * Governance controls.
 */


export type FounderIntelligenceSurfaceHealth =
    | "healthy"
    | "warning"
    | "critical";


export type FounderIntelligenceSurfaceAvailability =
    | "available"
    | "degraded"
    | "unavailable";



export interface FounderIntelligenceSurfaceEvidenceSummary {

    count: number;

    latestSource: string;

}



export interface FounderIntelligenceSurfaceGovernanceObservation {

    state: string;

    observation: string;

    confidence: number;

}



export interface FounderIntelligenceSurfaceState {


    surface:

        "founder-intelligence";


    availability:
        FounderIntelligenceSurfaceAvailability;


    health:
        FounderIntelligenceSurfaceHealth;


    confidence:
        number;


    observation:
        string;


    evidence:
        FounderIntelligenceSurfaceEvidenceSummary;


    governance:
        FounderIntelligenceSurfaceGovernanceObservation;

}
